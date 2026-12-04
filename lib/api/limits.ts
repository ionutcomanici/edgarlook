import "server-only";
import { and, eq, gt, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";

export const PER_IP_HOUR = 5, PER_EMAIL_DAY = 3;

// Per-network-address limit, per server instance (the Vercel Firewall rule covers instances in production).
const ipHits = new Map<string, number[]>();
export function ipAllowed(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now(), recent = (ipHits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= PER_IP_HOUR) { ipHits.set(ip, recent); return false; }
  ipHits.set(ip, [...recent, now]);
  return true;
}

/** Per-address limit across instances: emails sent to the address in the last 24 hours, from email_log. */
export async function emailAllowed(email: string) {
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.emailLog)
    .where(and(eq(schema.emailLog.email, email), gt(schema.emailLog.sentAt, sql`now() - interval '1 day'`)));
  return n < PER_EMAIL_DAY;
}

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const json = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
