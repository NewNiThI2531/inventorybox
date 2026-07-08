import { createResourceRoute } from "../../../lib/api/resource-route";
import { mockNotes } from "../../../data/mock-notes";
import { noteMapper } from "../../../lib/supabase/mappers";
import type { NoteRecord } from "../../../types/note";

const route = createResourceRoute<NoteRecord>({
  sheet: "notes",
  supabase: {
    table: "notes",
    mapper: noteMapper,
  },
  mockData: mockNotes,
  sort: (notes) =>
    [...notes].sort((a, b) => (b.created_at || "").localeCompare(a.created_at || "")),
  prepareCreate: (record) => {
    const now = new Date().toISOString();

    return {
      id: record.id || `note-${Date.now()}`,
      type: record.type || "task",
      title: record.title?.trim() || "Untitled note",
      content: record.content?.trim() || undefined,
      category: record.category || "Other",
      status: record.status || "active",
      priority: record.priority || "medium",
      dueDate: record.dueDate || undefined,
      dueTime: record.dueTime || undefined,
      remindAt: record.remindAt || undefined,
      created_at: record.created_at || now,
      updated_at: now,
    };
  },
});

export const GET = route.GET;
export const POST = route.POST;
export const PATCH = route.PATCH;
export const DELETE = route.DELETE;
