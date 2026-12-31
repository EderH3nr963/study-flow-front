import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import api from "@/services/api";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublicRoute =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  const isProtectedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/calendar") ||
    pathname.startsWith("/settings");

  if (!isPublicRoute && !isProtectedRoute) {
    return NextResponse.next();
  }

  let isAuthenticated = false;

  try {
    const res = await api.get("/api/auth/verify-token", {
      baseURL: request.nextUrl.origin,
      headers: {
        Cookie: request.headers.get("cookie") ?? "",
      },
      validateStatus: () => true,
    });

    isAuthenticated = res.status >= 200 && res.status < 300;
  } catch (error) {
    console.error("Proxy Auth Check Error:", error);
  }

  if (isAuthenticated && isPublicRoute) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (!isAuthenticated && isProtectedRoute) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};