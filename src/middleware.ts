import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { fetchSessionStatus } from "@/lib/api/auth";
import { API_URL } from "@/lib/config";

const AUTH_PAGES = ["/business/login", "/business/register", "/login", "/register"];

function isAuthPage(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return AUTH_PAGES.some((p) => path === p || path.startsWith(`${p}/`));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Never run auth on login/register pages
  if (isAuthPage(pathname)) {
    return NextResponse.next();
  }

  // Never run auth on Next.js prefetch requests
  if (
    request.headers.get("next-router-prefetch") ||
    request.headers.get("purpose") === "prefetch"
  ) {
    return NextResponse.next();
  }

  const isBusinessRoute = pathname.startsWith("/business");
  const loginUrl = isBusinessRoute ? "/business/login" : "/login";
  const scope = isBusinessRoute ? "business" : "users";

  if (!API_URL) {
    console.error("API_URL is not configured.");
    return new NextResponse("Authentication service is not configured.", {
      status: 500,
    });
  }

  try {
    const response = await fetchSessionStatus(scope, request.headers.get("cookie") || "");

    if (response.status === 401 || response.status === 403) {
      // Redirect only. Do NOT delete the cookie here.
      return NextResponse.redirect(new URL(loginUrl, request.url));
    }

    if (!response.ok) {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }

    if (isBusinessRoute) {
      const profile = await response.json();
      if (profile.account_type !== "business") {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    }

    return NextResponse.next();
  } catch (error) {
    console.error("Middleware authentication error:", error);
    return new NextResponse("Authentication service is temporarily unavailable.", {
      status: 503,
    });
  }
}

export const config = {
  // Only run on protected areas
  matcher: ["/profile/:path*", "/business/:path*","/admin/:path*","/admins/:path*"],
};