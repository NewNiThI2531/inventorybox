import { NextResponse } from "next/server";
import { defaultLocale, isLocale } from "../../../i18n/dictionaries";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const locale = isLocale(body?.locale) ? body.locale : defaultLocale;

  const response = NextResponse.json({ ok: true, locale });

  response.cookies.set("inventorybox_locale", locale, {
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  return response;
}
