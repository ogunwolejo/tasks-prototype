import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const authRoutes = [
  "/auth/login",
  "/auth/forgot-password",
  "/auth/reset-password",
];

const protectedPrefixes = ["/dashboard"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasRefreshToken = request.cookies.has("refresh_token");
  const hasAccessToken = request.cookies.has("access_token");

  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));
  const isProtectedRoute = protectedPrefixes.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (isAuthRoute && hasRefreshToken && hasAccessToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (isProtectedRoute && !hasRefreshToken) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!isAuthRoute && !isProtectedRoute) {
    if (hasRefreshToken && hasAccessToken) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    } else {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
  }

  return NextResponse.next();
}
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$).*)",
  ],
};
