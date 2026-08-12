import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decodeJwt } from "jose";

const AUTH_ROUTES = ["/login", "/cadastro"];
const PROTECTED_ROUTES = ["/cart", "/checkout", "/tickets", "/profile", "/orders"];

const ADMIN_ROLES = new Set(["admin", "organizer", "staff", "platform_admin"]);

function isAdminToken(token: string): boolean {
  try {
    const payload = decodeJwt(token);
    const role = payload.role as string | undefined;
    if (!role || !ADMIN_ROLES.has(role)) return false;
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function clearAdminCookie(res: NextResponse): NextResponse {
  res.cookies.set({
    name: "admin_token",
    value: "",
    path: "/",
    maxAge: 0,
    httpOnly: true,
    sameSite: "lax",
  });
  return res;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const isProtectedRoute = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const isAdminLoginPage = pathname === "/admin/login";
  const isAdminRoute =
    pathname === "/admin" || pathname.startsWith("/admin/");

  const hasSession = request.cookies.has("refresh_token");
  const adminToken = request.cookies.get("admin_token")?.value;
  const hasValidAdminToken = adminToken ? isAdminToken(adminToken) : false;

  // Regular auth routes: redirect home if already logged in
  if (isAuthRoute && hasSession) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Regular protected routes: require user session
  if (isProtectedRoute && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    loginUrl.searchParams.set("reason", "session_missing");
    return NextResponse.redirect(loginUrl);
  }

  // Admin login page: redirect to dashboard if already logged in as admin
  if (isAdminLoginPage && hasValidAdminToken) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  // Admin routes (except login): require valid admin token
  if (isAdminRoute && !isAdminLoginPage && !hasValidAdminToken) {
    const res = NextResponse.redirect(new URL("/admin/login", request.url));
    // If a stale/expired admin_token cookie is present, clear it so the user can't
    // get stuck in a half-authenticated state on the login page.
    if (adminToken) clearAdminCookie(res);
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/cadastro",
    "/cart",
    "/checkout",
    "/checkout/:path*",
    "/tickets",
    "/tickets/:path*",
    "/profile",
    "/orders/:path*",
    "/admin",
    "/admin/:path*",
  ],
};
