import { createResourceRoute } from "../../../lib/api/resource-route";
import { mockWorkouts } from "../../../data/mock-workouts";
import { workoutMapper } from "../../../lib/supabase/mappers";
import type { WorkoutRecord } from "../../../types/workout";

const route = createResourceRoute<WorkoutRecord>({
  sheet: "workouts",
  supabase: {
    table: "workouts",
    mapper: workoutMapper,
  },
  mockData: mockWorkouts,
  sort: (records) => [...records].sort((a, b) => a.date.localeCompare(b.date)),
  prepareCreate: (record) => {
    const now = new Date().toISOString();

    return {
      id: record.id || `workout-${Date.now()}`,
      date: record.date || now.slice(0, 10),
      dayOfWeek: record.dayOfWeek || "Mon",
      workoutType: record.workoutType || "mixed",
      title: record.title?.trim() || "Workout",
      durationMinutes: Number(record.durationMinutes) || 0,
      status: record.status || "planned",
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
