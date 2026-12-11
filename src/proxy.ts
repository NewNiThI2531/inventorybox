import { NextRequest, NextResponse } from "next/server";
import {
  getAppPassword,
  getAuthCookieName,
  isValidSessionToken,
} from "./lib/auth/session";
import {
  getSiteStatus,
  normalizeHostname,
} from "./lib/maintenance/site-status";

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

function shouldSkipMaintenanceCheck(pathname: string): boolean {
  return (
    pathname === "/maintenance" ||
    pathname.startsWith("/maintenance/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/") ||
    pathname === "/favicon.ico" ||
    pathname === "/icon.png" ||
    pathname === "/apple-icon.png"
  );
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (!shouldSkipMaintenanceCheck(pathname)) {
    const hostname = normalizeHostname(
      request.headers.get("x-forwarded-host") || request.headers.get("host"),
      request.nextUrl.hostname
    );

    if (hostname) {
      const status = await getSiteStatus(hostname);
      if (status.maintenance) {
        const requestHeaders = new Headers(request.headers);
        if (status.siteName) {
          requestHeaders.set("x-maintenance-site-name", status.siteName);
        }
        if (status.runtimeState) {
          requestHeaders.set(
            "x-maintenance-runtime-state",
            status.runtimeState
          );
        }
        if (status.updatedAt) {
          requestHeaders.set("x-maintenance-updated-at", status.updatedAt);
        }

        return NextResponse.rewrite(new URL("/maintenance", request.url), {
          request: {
            headers: requestHeaders,
          },
        });
      }
    }
  }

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
    "/((?!api|_next/static|_next/image|_next/webpack-hmr|maintenance|favicon\\.ico|icon\\.png|apple-icon\\.png|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff|woff2|ttf|otf)$).*)",
  ],
};
