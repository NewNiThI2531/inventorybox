import { NextRequest, NextResponse } from "next/server";

const protectedRoutes = [
  "/dashboard",
  "/items",
  "/notes",
  "/expenses",
  "/bills",
  "/settings",
];

async function hashValue(value: string) {
  const data = new TextEncoder().encode(value);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  const appPassword = process.env.APP_PASSWORD;
  const cookieName = process.env.AUTH_COOKIE_NAME || "inventorybox_auth";

  if (!appPassword) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const cookieValue = request.cookies.get(cookieName)?.value;
  const expectedValue = await hashValue(`inventorybox:${appPassword}`);

  if (cookieValue !== expectedValue) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/items/:path*",
    "/notes/:path*",
    "/expenses/:path*",
    "/bills/:path*",
    "/settings/:path*",
  ],
};
