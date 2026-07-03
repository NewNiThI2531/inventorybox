import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    data: {
      items: 24,
      notes: 8,
      expensesThisMonth: 3250,
      unpaidBills: 2,
    },
  });
}
