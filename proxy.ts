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
  const searchParams = request.nextUrl.searchParams;

  const hasRefreshToken = request.cookies.has("refresh_token");
  const hasAccessToken = request.cookies.has("access_token");
  const isAuthenticated = hasRefreshToken || hasAccessToken;

  const reason = searchParams.get("reason");

  if (reason === "session_expired" || reason === "no_token" || reason === "logged_out") {
    const response = NextResponse.next();

    response.cookies.set("access_token", "", {
      path: "/",
      expires: new Date(0),
    });
    response.cookies.set("refresh_token", "", {
      path: "/",
      expires: new Date(0),
    });

    return response;
  }

  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));
  const isProtectedRoute = protectedPrefixes.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("reason", "no_token");
    loginUrl.searchParams.set("callbackUrl", pathname);

    const response = NextResponse.redirect(loginUrl);

    response.cookies.set("access_token", "", {
      path: "/",
      expires: new Date(0),
    });
    response.cookies.set("refresh_token", "", {
      path: "/",
      expires: new Date(0),
    });

    return response;
  }

  if (pathname === "/") {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    } else {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$).*)",
  ],
};