import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PATHS = ["/", "/login", "/catalogo", "/api/auth/login", "/api/auth/register"];
const STATIC_PREFIXES = ["/_next", "/favicon.ico", "/manifest.json"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/") && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    let expectedOrigin = request.nextUrl.origin;
    if (process.env.NODE_ENV === "production") {
      try {
        const configured = new URL(process.env.APP_ORIGIN || "");
        if (configured.protocol !== "https:" || configured.origin !== process.env.APP_ORIGIN) {
          throw new Error("APP_ORIGIN must be an HTTPS origin without a path");
        }
        expectedOrigin = configured.origin;
      } catch {
        console.error("APP_ORIGIN must be configured as an HTTPS origin");
        return NextResponse.json({ error: "Server configuration error" }, { status: 503 });
      }
    }
    if (request.headers.get("origin") !== expectedOrigin) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
  }

  // Skip static assets
  if (STATIC_PREFIXES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Allow public paths
  if (PUBLIC_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  // This is only an early redirect; protected handlers verify the session.
  const token = request.cookies.get("session_token")?.value;

  if (!token) {
    // Redirect to login for page requests, 401 for API
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const headers = new Headers(request.headers);
  headers.delete("x-user-id");
  headers.delete("x-user-email");
  headers.delete("x-user-role");
  headers.set("x-pathname", pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.svg$).*)",
  ],
};
