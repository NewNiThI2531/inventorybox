import { NextResponse } from "next/server";
import { mockNotes } from "../../../data/mock-notes";

export async function GET() {
  return NextResponse.json({ data: mockNotes });
}
