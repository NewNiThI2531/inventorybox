import { NextResponse } from "next/server";
import { mockBills } from "../../../data/mock-bills";

export async function GET() {
  return NextResponse.json({ data: mockBills });
}
