import { createResourceRoute } from "../../../lib/api/resource-route";
import { mockRunningRecords } from "../../../data/mock-running";
import { runningMapper } from "../../../lib/supabase/mappers";
import type { RunningRecord } from "../../../types/running";

const route = createResourceRoute<RunningRecord>({
  sheet: "running",
  supabase: {
    table: "running_records",
    mapper: runningMapper,
  },
  mockData: mockRunningRecords,
  sort: (records) => [...records].sort((a, b) => b.date.localeCompare(a.date)),
  prepareCreate: (record) => {
    const now = new Date().toISOString();

    return {
      id: record.id || `run-${Date.now()}`,
      date: record.date || now.slice(0, 10),
      title: record.title?.trim() || "Run record",
      runType: record.runType || "easy",
      distanceKm: Number(record.distanceKm) || 0,
      durationMinutes: Number(record.durationMinutes) || 0,
      pace: record.pace?.trim() || undefined,
      zone: record.zone || "zone2",
      route: record.route?.trim() || undefined,
      note: record.note?.trim() || undefined,
      created_at: record.created_at || now,
      updated_at: now,
    };
  },
});

export const GET = route.GET;
export const POST = route.POST;
export const PATCH = route.PATCH;
export const DELETE = route.DELETE;
