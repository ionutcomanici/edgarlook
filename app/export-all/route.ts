// Trap path: linked from nowhere, disallowed in robots.txt. Anything requesting it ignored robots.txt,
// so every hit is logged (address, user agent, time) for the access-log review.
export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  console.warn(JSON.stringify({ event: "trap_hit", path: "/export-all", ip, ua: req.headers.get("user-agent"), at: new Date().toISOString() }));
  return new Response("Not available.\n", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" } });
}
