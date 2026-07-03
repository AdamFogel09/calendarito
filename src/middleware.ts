import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, isSessionTokenValid } from "@/lib/auth";

// Runs on Node.js (not the Edge runtime) so we can use Node's crypto module for
// the session token check in lib/auth.ts.
export const runtime = "nodejs";

const PUBLIC_PATHS = ["/login", "/api/login", "/manifest.json", "/sw.js"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic = PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(path + "/"));
  if (isPublic || pathname.startsWith("/icons/")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!isSessionTokenValid(token)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all paths except static assets and Next.js internals.
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
