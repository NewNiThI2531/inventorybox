import { NextRequest, NextResponse } from "next/server";
import {
  getAppPassword,
  getAuthCookieName,
  isValidSessionToken,
} from "./lib/auth/session";

const protectedRoutes = [
  "/dashboard",
  "/items",
  "/notes",
  "/expenses",
  "/bills",
  "/running",
  "/workouts",
  "/settings",
];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  const appPassword = getAppPassword();
  const cookieName = getAuthCookieName();

  if (!appPassword) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const cookieValue = request.cookies.get(cookieName)?.value;

  if (!(await isValidSessionToken(cookieValue))) {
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
    "/running/:path*",
    "/workouts/:path*",
    "/settings/:path*",
  ],
};
