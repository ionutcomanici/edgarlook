import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { EMAIL, emailAllowed, ipAllowed, json } from "@/lib/api/limits";
import { sendForgetLink } from "@/lib/email/send";

export const dynamic = "force-dynamic";

/** POST { email }: sends a deletion link when the address is known. Same answer either way. */
export async function POST(req: Request) {
  if (!ipAllowed(req)) return json({ ok: false, error: "rate_limited" }, 429);
  const body = (await req.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email) || email.length > 254) return json({ ok: false, error: "invalid_email" }, 400);
  const [known] = await db.select({ id: schema.emailCaptures.id }).from(schema.emailCaptures).where(eq(schema.emailCaptures.email, email)).limit(1);
  if (known && (await emailAllowed(email))) {
    try { await sendForgetLink(email); } catch (e) { console.error("forget-request: send failed", e); }
  }
  return json({ ok: true });
}
