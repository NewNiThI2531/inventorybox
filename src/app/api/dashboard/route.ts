import { NextRequest, NextResponse } from "next/server";
import { mockItems } from "../../../data/mock-items";
import { requireApiSession } from "../../../lib/api/auth";
import {
  getDataBackend,
  getInvalidBackendMessage,
} from "../../../lib/api/data-backend";
import { listRows } from "../../../lib/google/apps-script-client";
import { isGoogleAppsScriptConfigured } from "../../../lib/google/config";
import { isNeonConfigured } from "../../../lib/neon/config";
import { countNeonRecords } from "../../../lib/neon/records";
import { isSupabaseConfigured } from "../../../lib/supabase/config";
import { countSupabaseRecords } from "../../../lib/supabase/records";
import type { PersonalItem } from "../../../types/item";

export async function GET(request: NextRequest) {
  const unauthorized = await requireApiSession(request);

  if (unauthorized) {
    return unauthorized;
  }

  const backend = getDataBackend();

  if (backend === "invalid") {
    return NextResponse.json(
      { message: getInvalidBackendMessage() },
      { status: 500 }
    );
  }

  if (backend === "neon" && !isNeonConfigured()) {
    return NextResponse.json(
      { message: "DATA_BACKEND is set to neon, but DATABASE_URL is missing." },
      { status: 500 }
    );
  }

  if (backend === "supabase" && !isSupabaseConfigured()) {
    return NextResponse.json(
      {
        message:
          "DATA_BACKEND is set to supabase, but Supabase environment variables are missing.",
      },
      { status: 500 }
    );
  }

  if (backend === "google" && !isGoogleAppsScriptConfigured()) {
    return NextResponse.json(
      {
        message:
          "DATA_BACKEND is set to google, but Google Apps Script environment variables are missing.",
      },
      { status: 500 }
    );
  }

  const shouldUseNeon =
    (backend === "neon" || backend === "auto") && isNeonConfigured();
  const shouldUseSupabase =
    !shouldUseNeon &&
    (backend === "supabase" || backend === "auto") &&
    isSupabaseConfigured();
  const shouldUseGoogle =
    !shouldUseNeon &&
    !shouldUseSupabase &&
    (backend === "google" || backend === "auto") &&
    isGoogleAppsScriptConfigured();

  if (shouldUseNeon || shouldUseSupabase) {
    const countRecords = shouldUseNeon
      ? countNeonRecords
      : countSupabaseRecords;

    const [items, pendingCart] = await Promise.all([
      countRecords("items"),
      countRecords("shopping_cart_items"),
    ]);

    return NextResponse.json({
      data: {
        items,
        pendingCart,
      },
      source: shouldUseNeon ? "neon" : "supabase",
    });
  }

  const items = shouldUseGoogle
    ? await listRows<PersonalItem>("items")
    : mockItems;

  return NextResponse.json({
    data: {
      items: items.length,
      pendingCart: 0,
    },
    source: shouldUseGoogle ? "google" : "mock",
  });
}
