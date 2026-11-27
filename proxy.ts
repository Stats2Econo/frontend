import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "s2e_session";
const PROTECTED_PREFIXES = ["/dashboard", "/admin", "/onboarding"];

/**
 * Optimistic guard: sends visitors without a session cookie to the login page.
 * The real session check happens in lib/auth.ts on every protected page.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected && !request.cookies.has(SESSION_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip API routes (they check auth themselves), static assets and images.
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
