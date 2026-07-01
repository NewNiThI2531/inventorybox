import { NextResponse } from "next/server";

async function hashValue(value: string) {
  const data = new TextEncoder().encode(value);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function POST(request: Request) {
  const { password } = await request.json();

  const appPassword = process.env.APP_PASSWORD;
  const cookieName = process.env.AUTH_COOKIE_NAME || "inventorybox_auth";

  if (!appPassword) {
    return NextResponse.json(
      { message: "APP_PASSWORD is not configured" },
      { status: 500 }
    );
  }

  if (password !== appPassword) {
    return NextResponse.json(
      { message: "Invalid password" },
      { status: 401 }
    );
  }

  const sessionValue = await hashValue(`inventorybox:${appPassword}`);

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