import { NextResponse } from "next/server";
import { mockItems } from "../../../data/mock-items";

export async function GET() {
  return NextResponse.json({ data: mockItems });
}
