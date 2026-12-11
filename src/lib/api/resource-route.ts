import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "./auth";
import { getDataBackend, getInvalidBackendMessage } from "./data-backend";
import {
  createRow,
  deleteRow,
  listRows,
  SheetName,
  updateRow,
} from "../google/apps-script-client";
import { isGoogleAppsScriptConfigured } from "../google/config";
import { isNeonConfigured } from "../neon/config";
import {
  createNeonRecord,
  deleteNeonRecord,
  listNeonRecords,
  updateNeonRecord,
} from "../neon/records";
import { isSupabaseConfigured } from "../supabase/config";
import {
  createSupabaseRecord,
  deleteSupabaseRecord,
  listSupabaseRecords,
  RecordMapper,
  SupabaseTableName,
  updateSupabaseRecord,
} from "../supabase/records";

type ResourceRouteConfig<T extends { id: string }> = {
  sheet: SheetName;
  supabase?: {
    table: SupabaseTableName;
    mapper: RecordMapper<T>;
  };
  mockData: T[];
  sort?: (records: T[]) => T[];
  prepareCreate?: (record: Partial<T>) => T;
  prepareUpdate?: (patch: Partial<T>) => Partial<T>;
};

export function createResourceRoute<T extends { id: string }>(
  config: ResourceRouteConfig<T>
) {
  function backendError(message: string) {
    return NextResponse.json({ message }, { status: 500 });
  }

  function readMockData() {
    return {
      data: config.sort ? config.sort([...config.mockData]) : config.mockData,
      source: "mock" as const,
    };
  }

  async function GET(request: NextRequest) {
    const unauthorized = await requireApiSession(request);

    if (unauthorized) {
      return unauthorized;
    }

    const backend = getDataBackend();

    if (!["auto", "neon", "supabase", "google", "mock"].includes(backend)) {
      return backendError(getInvalidBackendMessage());
    }

    if (backend === "mock") {
      return NextResponse.json(readMockData());
    }

    if (backend === "neon" && !config.supabase) {
      return backendError("This resource does not support Neon.");
    }

    if (
      (backend === "neon" || backend === "auto") &&
      config.supabase &&
      isNeonConfigured()
    ) {
      const records = await listNeonRecords(
        config.supabase.table,
        config.supabase.mapper
      );

      return NextResponse.json({
        data: config.sort ? config.sort(records) : records,
        source: "neon",
      });
    }

    if (backend === "neon") {
      return backendError(
        "DATA_BACKEND is set to neon, but DATABASE_URL is missing."
      );
    }

    if (backend === "supabase" && !config.supabase) {
      return backendError("This resource does not support Supabase.");
    }

    if (
      (backend === "supabase" || backend === "auto") &&
      config.supabase &&
      isSupabaseConfigured()
    ) {
      const records = await listSupabaseRecords(
        config.supabase.table,
        config.supabase.mapper
      );

      return NextResponse.json({
        data: config.sort ? config.sort(records) : records,
        source: "supabase",
      });
    }

    if (backend === "supabase") {
      return backendError(
        "DATA_BACKEND is set to supabase, but Supabase environment variables are missing."
      );
    }

    if (backend === "google" && !isGoogleAppsScriptConfigured()) {
      return backendError(
        "DATA_BACKEND is set to google, but Google Apps Script environment variables are missing."
      );
    }

    if (backend === "auto" && !isGoogleAppsScriptConfigured()) {
      return NextResponse.json(readMockData());
    }

    const rows = await listRows<T>(config.sheet);

    return NextResponse.json({
      data: config.sort ? config.sort(rows) : rows,
      source: "google",
    });
  }

  async function POST(request: NextRequest) {
    const unauthorized = await requireApiSession(request);

    if (unauthorized) {
      return unauthorized;
    }

    const body = (await request.json()) as Partial<T> & {
      created_at?: string;
    };
    const now = new Date().toISOString();
    const prepared = config.prepareCreate
      ? config.prepareCreate(body)
      : ({
          ...body,
          id: body.id || `${config.sheet}-${Date.now()}`,
          created_at: body.created_at || now,
          updated_at: now,
        } as unknown as T);

    const backend = getDataBackend();

    if (backend === "mock") {
      return NextResponse.json({
        data: prepared,
        source: "mock",
      });
    }

    if (backend === "neon" && !config.supabase) {
      return backendError("This resource does not support Neon.");
    }

    if (
      (backend === "neon" || backend === "auto") &&
      config.supabase &&
      isNeonConfigured()
    ) {
      const created = await createNeonRecord(
        config.supabase.table,
        prepared,
        config.supabase.mapper
      );

      return NextResponse.json({
        data: created,
        source: "neon",
      });
    }

    if (backend === "neon") {
      return backendError(
        "DATA_BACKEND is set to neon, but DATABASE_URL is missing."
      );
    }

    if (backend === "supabase" && !config.supabase) {
      return backendError("This resource does not support Supabase.");
    }

    if (
      (backend === "supabase" || backend === "auto") &&
      config.supabase &&
      isSupabaseConfigured()
    ) {
      const created = await createSupabaseRecord(
        config.supabase.table,
        prepared,
        config.supabase.mapper
      );

      return NextResponse.json({
        data: created,
        source: "supabase",
      });
    }

    if (backend === "supabase") {
      return backendError(
        "DATA_BACKEND is set to supabase, but Supabase environment variables are missing."
      );
    }

    if (backend === "google" && !isGoogleAppsScriptConfigured()) {
      return backendError(
        "DATA_BACKEND is set to google, but Google Apps Script environment variables are missing."
      );
    }

    if (backend === "auto" && !isGoogleAppsScriptConfigured()) {
      return NextResponse.json({
        data: prepared,
        source: "mock",
      });
    }

    const created = await createRow<T>(config.sheet, prepared);

    return NextResponse.json({
      data: created,
      source: "google",
    });
  }

  async function PATCH(request: NextRequest) {
    const unauthorized = await requireApiSession(request);

    if (unauthorized) {
      return unauthorized;
    }

    const body = (await request.json()) as Partial<T> & { id?: string };

    if (!body.id) {
      return NextResponse.json({ message: "Missing id" }, { status: 400 });
    }

    const patch = config.prepareUpdate
      ? config.prepareUpdate(body)
      : ({
          ...body,
          updated_at: new Date().toISOString(),
        } as Partial<T>);

    delete (patch as { id?: string }).id;

    const backend = getDataBackend();

    if (backend === "mock") {
      return NextResponse.json({
        data: {
          id: body.id,
          ...patch,
        },
        source: "mock",
      });
    }

    if (backend === "neon" && !config.supabase) {
      return backendError("This resource does not support Neon.");
    }

    if (
      (backend === "neon" || backend === "auto") &&
      config.supabase &&
      isNeonConfigured()
    ) {
      const updated = await updateNeonRecord(
        config.supabase.table,
        body.id,
        patch,
        config.supabase.mapper
      );

      return NextResponse.json({
        data: updated,
        source: "neon",
      });
    }

    if (backend === "neon") {
      return backendError(
        "DATA_BACKEND is set to neon, but DATABASE_URL is missing."
      );
    }

    if (backend === "supabase" && !config.supabase) {
      return backendError("This resource does not support Supabase.");
    }

    if (
      (backend === "supabase" || backend === "auto") &&
      config.supabase &&
      isSupabaseConfigured()
    ) {
      const updated = await updateSupabaseRecord(
        config.supabase.table,
        body.id,
        patch,
        config.supabase.mapper
      );

      return NextResponse.json({
        data: updated,
        source: "supabase",
      });
    }

    if (backend === "supabase") {
      return backendError(
        "DATA_BACKEND is set to supabase, but Supabase environment variables are missing."
      );
    }

    if (backend === "google" && !isGoogleAppsScriptConfigured()) {
      return backendError(
        "DATA_BACKEND is set to google, but Google Apps Script environment variables are missing."
      );
    }

    if (backend === "auto" && !isGoogleAppsScriptConfigured()) {
      return NextResponse.json({
        data: {
          id: body.id,
          ...patch,
        },
        source: "mock",
      });
    }

    const updated = await updateRow<T>(config.sheet, body.id, patch);

    return NextResponse.json({
      data: updated,
      source: "google",
    });
  }

  async function DELETE(request: NextRequest) {
    const unauthorized = await requireApiSession(request);

    if (unauthorized) {
      return unauthorized;
    }

    const body = (await request.json()) as { id?: string };

    if (!body.id) {
      return NextResponse.json({ message: "Missing id" }, { status: 400 });
    }

    const backend = getDataBackend();

    if (backend === "mock") {
      return NextResponse.json({
        data: { id: body.id },
        source: "mock",
      });
    }

    if (backend === "neon" && !config.supabase) {
      return backendError("This resource does not support Neon.");
    }

    if (
      (backend === "neon" || backend === "auto") &&
      config.supabase &&
      isNeonConfigured()
    ) {
      const deleted = await deleteNeonRecord(config.supabase.table, body.id);

      return NextResponse.json({
        data: deleted,
        source: "neon",
      });
    }

    if (backend === "neon") {
      return backendError(
        "DATA_BACKEND is set to neon, but DATABASE_URL is missing."
      );
    }

    if (backend === "supabase" && !config.supabase) {
      return backendError("This resource does not support Supabase.");
    }

    if (
      (backend === "supabase" || backend === "auto") &&
      config.supabase &&
      isSupabaseConfigured()
    ) {
      const deleted = await deleteSupabaseRecord(config.supabase.table, body.id);

      return NextResponse.json({
        data: deleted,
        source: "supabase",
      });
    }

    if (backend === "supabase") {
      return backendError(
        "DATA_BACKEND is set to supabase, but Supabase environment variables are missing."
      );
    }

    if (backend === "google" && !isGoogleAppsScriptConfigured()) {
      return backendError(
        "DATA_BACKEND is set to google, but Google Apps Script environment variables are missing."
      );
    }

    if (backend === "auto" && !isGoogleAppsScriptConfigured()) {
      return NextResponse.json({
        data: { id: body.id },
        source: "mock",
      });
    }

    const deleted = await deleteRow(config.sheet, body.id);

    return NextResponse.json({
      data: deleted,
      source: "google",
    });
  }

  return { GET, POST, PATCH, DELETE };
}
