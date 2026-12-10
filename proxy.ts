
import { NextRequest, NextResponse } from "next/server";
import {
  verifyAccessToken,
} from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // In auth routes, do not run automatic refresh.
  if (
    pathname === "/api/auth/login" ||
    pathname === "/api/auth/signup" ||
    pathname === "/api/auth/logout" ||
    pathname === "/api/auth/refresh"
  ) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("accessToken")?.value;

  // Access token valid hai.
  if (accessToken && verifyAccessToken(accessToken)) {
    return NextResponse.next();
  }

  // Access token missing ya expired hai.
  const refreshToken = request.cookies.get("refreshToken")?.value;

  if (!refreshToken) {
    return NextResponse.next();
  }

  try {
    const refreshUrl = new URL("/api/auth/refresh", request.url);

    const refreshResponse = await fetch(refreshUrl, {
      method: "POST",
      headers: {
        cookie: request.headers.get("cookie") ?? "",
      },
      cache: "no-store",
    });

    if (!refreshResponse.ok) {
      return NextResponse.next();
    }

    const setCookies = refreshResponse.headers.getSetCookie();

    const accessCookie = setCookies.find((cookie) =>
      cookie.startsWith("accessToken=")
    );

    const newAccessToken = accessCookie
      ?.match(/^accessToken=([^;]+)/)?.[1];

    if (!newAccessToken) {
      return NextResponse.next();
    }

    // Current request mein bhi new token update karo.
    request.cookies.set("accessToken", newAccessToken);

    const response = NextResponse.next({
      request,
    });

    // Browser mein bhi new token save karo.
    response.cookies.set("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 15,
    });

    return response;
  } catch (error) {
    console.error("Token refresh error:", error);
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
