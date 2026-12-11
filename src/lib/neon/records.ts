import { neon } from "@neondatabase/serverless";
import type {
  RecordMapper,
  SupabaseRecord,
  SupabaseTableName,
} from "../supabase/records";
import { getNeonDatabaseUrl } from "./config";

const ALLOWED_TABLES = new Set<SupabaseTableName>([
  "items",
  "shopping_cart_items",
  "notes",
  "expenses",
  "bills",
  "running_records",
  "workouts",
]);

const DATE_ONLY_COLUMNS = new Set(["date", "due_date"]);

const OPERATOR_SQL: Record<"eq" | "gte" | "lte" | "lt" | "gt", string> = {
  eq: "=",
  gte: ">=",
  lte: "<=",
  lt: "<",
  gt: ">",
};

type NeonFilter = {
  column: string;
  operator: "eq" | "gte" | "lte" | "lt" | "gt";
  value: string | number | boolean;
};

type NeonListOptions = {
  filters?: NeonFilter[];
  limit?: number;
  order?: {
    column: string;
    ascending?: boolean;
  };
};

let cachedSql: ReturnType<typeof neon> | null = null;
let cachedUrl = "";

function getSqlClient() {
  const url = getNeonDatabaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL is not configured for Neon.");
  }

  if (!cachedSql || cachedUrl !== url) {
    cachedSql = neon(url);
    cachedUrl = url;
  }

  return cachedSql;
}

function assertValidTable(table: SupabaseTableName): string {
  if (!ALLOWED_TABLES.has(table)) {
    throw new Error(`Unsupported table: ${table}`);
  }
  return `"${table}"`;
}

function assertValidColumn(column: string): string {
  if (!/^[a-z_][a-z0-9_]*$/.test(column)) {
    throw new Error(`Invalid column identifier: ${column}`);
  }
  return `"${column}"`;
}

function normalizeRow(row: Record<string, unknown>): Record<string, unknown> {
  const normalized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (value instanceof Date) {
      normalized[key] = DATE_ONLY_COLUMNS.has(key)
        ? value.toISOString().slice(0, 10)
        : value.toISOString();
    } else {
      normalized[key] = value;
    }
  }
  return normalized;
}

function buildWhereClause(
  filters: NeonFilter[] = [],
  startIndex = 1
): { clause: string; params: unknown[] } {
  if (filters.length === 0) {
    return { clause: "", params: [] };
  }

  const conditions: string[] = [];
  const params: unknown[] = [];
  let paramIndex = startIndex;

  for (const filter of filters) {
    const col = assertValidColumn(filter.column);
    const op = OPERATOR_SQL[filter.operator];
    if (!op) {
      throw new Error(`Unsupported filter operator: ${filter.operator}`);
    }
    conditions.push(`${col} ${op} $${paramIndex}`);
    params.push(filter.value);
    paramIndex += 1;
  }

  return {
    clause: ` WHERE ${conditions.join(" AND ")}`,
    params,
  };
}

export async function listNeonRecords<T extends SupabaseRecord>(
  table: SupabaseTableName,
  mapper: RecordMapper<T>,
  options: NeonListOptions = {}
) {
  const sql = getSqlClient();
  const tableIdent = assertValidTable(table);
  const { clause, params } = buildWhereClause(options.filters);

  let query = `SELECT * FROM public.${tableIdent}${clause}`;

  if (options.order) {
    const orderCol = assertValidColumn(options.order.column);
    const direction = options.order.ascending === false ? "DESC" : "ASC";
    query += ` ORDER BY ${orderCol} ${direction}`;
  }

  if (typeof options.limit === "number" && options.limit > 0) {
    params.push(options.limit);
    query += ` LIMIT $${params.length}`;
  }

  const rows = (await sql.query(query, params)) as Record<string, unknown>[];
  return rows.map((row) => mapper.fromDatabase(normalizeRow(row)));
}

export async function countNeonRecords(
  table: SupabaseTableName,
  filters: NeonFilter[] = []
) {
  const sql = getSqlClient();
  const tableIdent = assertValidTable(table);
  const { clause, params } = buildWhereClause(filters);

  const query = `SELECT count(*)::int AS count FROM public.${tableIdent}${clause}`;
  const rows = (await sql.query(query, params)) as Array<{ count: number }>;
  return Number(rows[0]?.count ?? 0);
}

export async function createNeonRecord<T extends SupabaseRecord>(
  table: SupabaseTableName,
  record: T,
  mapper: RecordMapper<T>
) {
  const sql = getSqlClient();
  const tableIdent = assertValidTable(table);
  const payload = mapper.toDatabase(record);
  const entries = Object.entries(payload);

  if (entries.length === 0) {
    throw new Error(`Cannot insert empty record into ${table}`);
  }

  const columns = entries.map(([col]) => assertValidColumn(col)).join(", ");
  const placeholders = entries.map((_, index) => `$${index + 1}`).join(", ");
  const values = entries.map(([, value]) => value);

  const query = `INSERT INTO public.${tableIdent} (${columns}) VALUES (${placeholders}) RETURNING *`;
  const rows = (await sql.query(query, values)) as Record<string, unknown>[];

  if (!rows[0]) {
    throw new Error(`Insert into ${table} did not return a row.`);
  }

  return mapper.fromDatabase(normalizeRow(rows[0]));
}

export async function updateNeonRecord<T extends SupabaseRecord>(
  table: SupabaseTableName,
  id: string,
  patch: Partial<T>,
  mapper: RecordMapper<T>
) {
  const sql = getSqlClient();
  const tableIdent = assertValidTable(table);
  const payload = mapper.toDatabase(patch);
  const entries = Object.entries(payload).filter(([col]) => col !== "id");

  if (entries.length === 0) {
    const query = `SELECT * FROM public.${tableIdent} WHERE "id" = $1`;
    const rows = (await sql.query(query, [id])) as Record<string, unknown>[];
    if (!rows[0]) {
      throw new Error(`Record ${id} not found in ${table}.`);
    }
    return mapper.fromDatabase(normalizeRow(rows[0]));
  }

  const assignments = entries
    .map(([col], index) => `${assertValidColumn(col)} = $${index + 1}`)
    .join(", ");
  const values = [...entries.map(([, value]) => value), id];

  const query = `UPDATE public.${tableIdent} SET ${assignments} WHERE "id" = $${values.length} RETURNING *`;
  const rows = (await sql.query(query, values)) as Record<string, unknown>[];

  if (!rows[0]) {
    throw new Error(`Record ${id} not found in ${table}.`);
  }

  return mapper.fromDatabase(normalizeRow(rows[0]));
}

export async function deleteNeonRecord(table: SupabaseTableName, id: string) {
  const sql = getSqlClient();
  const tableIdent = assertValidTable(table);

  await sql.query(`DELETE FROM public.${tableIdent} WHERE "id" = $1`, [id]);
  return { id };
}
