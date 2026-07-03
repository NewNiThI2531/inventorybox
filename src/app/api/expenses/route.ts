import { NextResponse } from "next/server";
import { mockExpenses } from "../../../data/mock-expenses";

export async function GET() {
  return NextResponse.json({ data: mockExpenses });
}
