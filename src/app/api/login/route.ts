import { NextResponse } from "next/server";
import {
  createSessionToken,
  getAppPassword,
  getAuthCookieName,
} from "../../../lib/auth/session";

export async function POST(request: Request) {
  const { password } = await request.json();

  const submittedPassword =
    typeof password === "string" ? password.trim() : "";
  const appPassword = getAppPassword();
  const cookieName = getAuthCookieName();

  if (!appPassword) {
    return NextResponse.json(
      { message: "APP_PASSWORD is not configured" },
      { status: 500 }
    );
  }

  if (submittedPassword !== appPassword) {
    return NextResponse.json(
      {
        message: "Invalid password",
        debug:
          process.env.NODE_ENV === "development"
            ? {
                submittedLength: submittedPassword.length,
                expectedLength: appPassword.length,
              }
            : undefined,
      },
      { status: 401 }
    );
  }

  const sessionValue = await createSessionToken(appPassword);

  const response = NextResponse.json({ ok: true });

  response.cookies.set(cookieName, sessionValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}
