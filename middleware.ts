import { NextResponse, type NextRequest } from "next/server";

// Page rate limit: 60 page requests per minute per network address.
// Best effort: counts live in one server instance's memory. In production the same rule is also set
// as a Vercel Firewall rate-limit rule, which counts across instances (see docs/launch.md).
const LIMIT = 60, WINDOW_MS = 60_000;
const hits = new Map<string, { start: number; count: number }>();

export function middleware(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.start > WINDOW_MS) hits.set(ip, { start: now, count: 1 });
  else if (++h.count > LIMIT) {
    return new NextResponse("Too many requests.\n", {
      status: 429,
      headers: { "Retry-After": String(Math.ceil((h.start + WINDOW_MS - now) / 1000)), "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  if (hits.size > 10_000) for (const [k, v] of hits) if (now - v.start > WINDOW_MS) hits.delete(k);
  return NextResponse.next();
}

// Pages only: static assets, the API (own limits, session 10) and metadata files are not counted.
export const config = {
  matcher: ["/((?!_next/|api/|favicon.ico|robots.txt|sitemap.xml|llms.txt).*)"],
};
