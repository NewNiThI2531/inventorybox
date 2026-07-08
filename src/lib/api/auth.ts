import { NextRequest, NextResponse } from "next/server";
import { getAuthCookieName, isValidSessionToken } from "../auth/session";

export async function requireApiSession(request: NextRequest) {
  const cookieName = getAuthCookieName();
  const cookieValue = request.cookies.get(cookieName)?.value;

  if (await isValidSessionToken(cookieValue)) {
    return null;
  }

  return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
}

