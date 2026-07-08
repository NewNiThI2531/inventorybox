import { createSupabaseServerClient } from "./server";

export type SupabaseTableName =
  | "items"
  | "notes"
  | "expenses"
  | "bills"
  | "running_records"
  | "workouts";

export type SupabaseRecord = { id: string };

export type RecordMapper<T extends SupabaseRecord> = {
  toDatabase: (record: Partial<T>) => Record<string, unknown>;
  fromDatabase: (row: Record<string, unknown>) => T;
};

export async function listSupabaseRecords<T extends SupabaseRecord>(
  table: SupabaseTableName,
  mapper: RecordMapper<T>
) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.from(table).select("*");

  if (error) {
    throw error;
  }

  return (data || []).map((row) => mapper.fromDatabase(row));
}

export async function createSupabaseRecord<T extends SupabaseRecord>(
  table: SupabaseTableName,
  record: T,
  mapper: RecordMapper<T>
) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from(table)
    .insert(mapper.toDatabase(record))
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapper.fromDatabase(data);
}

export async function updateSupabaseRecord<T extends SupabaseRecord>(
  table: SupabaseTableName,
  id: string,
  patch: Partial<T>,
  mapper: RecordMapper<T>
) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from(table)
    .update(mapper.toDatabase(patch))
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapper.fromDatabase(data);
}

export async function deleteSupabaseRecord(table: SupabaseTableName, id: string) {
  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from(table).delete().eq("id", id);

  if (error) {
    throw error;
  }

  return { id };
}
