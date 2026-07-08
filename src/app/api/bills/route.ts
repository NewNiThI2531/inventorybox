import { createResourceRoute } from "../../../lib/api/resource-route";
import { mockBills } from "../../../data/mock-bills";
import { billMapper } from "../../../lib/supabase/mappers";
import type { MonthlyBill } from "../../../types/bill";

const route = createResourceRoute<MonthlyBill>({
  sheet: "bills",
  supabase: {
    table: "bills",
    mapper: billMapper,
  },
  mockData: mockBills,
  sort: (bills) => [...bills].sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
  prepareCreate: (record) => {
    const now = new Date().toISOString();

    return {
      id: record.id || `bill-${Date.now()}`,
      name: record.name?.trim() || "Untitled bill",
      amount: Number(record.amount) || 0,
      dueDate: record.dueDate || now.slice(0, 10),
      category: record.category || "Other",
      status: record.status || "unpaid",
      note: record.note?.trim() || undefined,
      attachmentFileId: record.attachmentFileId,
      attachmentUrl: record.attachmentUrl,
      created_at: record.created_at || now,
      updated_at: now,
    };
  },
});

export const GET = route.GET;
export const POST = route.POST;
export const PATCH = route.PATCH;
export const DELETE = route.DELETE;
