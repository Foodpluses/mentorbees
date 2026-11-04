import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const protectedPrefixes = ["/admin", "/mentor/home", "/mentee/home", "/dashboard"];

function sessionCookieName(req: NextRequest) {
  // Auth.js v5 cookie names (Secure prefix on HTTPS)
  const proto = req.headers.get("x-forwarded-proto") || req.nextUrl.protocol;
  const secure = proto === "https" || proto === "https:";
  return secure ? "__Secure-authjs.session-token" : "authjs.session-token";
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const needsAuth = protectedPrefixes.some((p) => pathname.startsWith(p));
  if (!needsAuth) return NextResponse.next();

  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  const token = await getToken({
    req,
    secret,
    cookieName: sessionCookieName(req),
    secureCookie:
      (req.headers.get("x-forwarded-proto") || req.nextUrl.protocol).startsWith(
        "https",
      ),
  });

  if (!token) {
    const login = new URL("/login", req.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  if (pathname.startsWith("/admin") && token.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/mentor/home/:path*", "/mentee/home/:path*", "/dashboard"],
};
