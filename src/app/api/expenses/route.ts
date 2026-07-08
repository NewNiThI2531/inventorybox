import { createResourceRoute } from "../../../lib/api/resource-route";
import { mockExpenses } from "../../../data/mock-expenses";
import { expenseMapper } from "../../../lib/supabase/mappers";
import type { ExpenseRecord } from "../../../types/expense";

const route = createResourceRoute<ExpenseRecord>({
  sheet: "expenses",
  supabase: {
    table: "expenses",
    mapper: expenseMapper,
  },
  mockData: mockExpenses,
  sort: (expenses) => [...expenses].sort((a, b) => b.date.localeCompare(a.date)),
  prepareCreate: (record) => {
    const now = new Date().toISOString();

    return {
      id: record.id || `expense-${Date.now()}`,
      date: record.date || now.slice(0, 10),
      title: record.title?.trim() || "Untitled expense",
      amount: Number(record.amount) || 0,
      category: record.category || "Other",
      paymentMethod: record.paymentMethod || "wallet",
      merchant: record.merchant?.trim() || undefined,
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
