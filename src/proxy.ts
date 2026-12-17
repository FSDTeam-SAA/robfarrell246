import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

/** Pages reachable without a session. */
const AUTH_PAGES = [
  "/login",
  "/signin",
  "/register",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
];

/** Read-only reports that anyone with the link may open, signed in or not. */
const isSharedReport = (pathname: string) => pathname.startsWith("/share/");

const isAuthPage = (pathname: string) =>
  AUTH_PAGES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isSharedReport(pathname)) return NextResponse.next();

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });
  const isAuthenticated =
    !!token && !!token.accessToken && token.error !== "RefreshAccessTokenError";

  if (isAuthPage(pathname)) {
    // The password-reset steps are part of a flow that does not need a session,
    // but signed-in users have no reason to see login / register.
    const isResetFlow =
      pathname.startsWith("/forgot-password") ||
      pathname.startsWith("/reset-password") ||
      pathname.startsWith("/verify-email");
    if (isAuthenticated && !isResetFlow) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (!isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Admins use the separate admin dashboard, never this website.
  if (token?.role === "ADMIN") {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("error", "AdminNotAllowed");
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip Next internals, NextAuth routes and anything with a file extension
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
