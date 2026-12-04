import { and, eq } from "drizzle-orm";
import { PUBLISHED } from "@/config/companies";
import { db, schema } from "@/lib/db";
import { EMAIL, emailAllowed, ipAllowed, json } from "@/lib/api/limits";
import { sendConfirmation, type CaptureKind } from "@/lib/email/send";

export const dynamic = "force-dynamic";

const TICKER = /^[a-z.\-]{1,10}$/;
// pro_waitlist stays in the database enum for old rows; the site has no paid plan, so it is no longer accepted.
const KINDS: CaptureKind[] = ["alert", "coverage_request", "api_waitlist"];
// Waitlists are not about a company; they store this placeholder in the required ticker column.
const NO_TICKER = "*";

/**
 * POST { email, ticker?, kind, note? }. Stores the capture and sends exactly one email: the confirmation.
 * The same answer is returned whether or not the address was already known.
 */
export async function POST(req: Request) {
  if (!ipAllowed(req)) return json({ ok: false, error: "rate_limited" }, 429);

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const kind = body?.kind as CaptureKind;
  const waitlist = kind === "pro_waitlist" || kind === "api_waitlist";
  const ticker = waitlist ? NO_TICKER : typeof body?.ticker === "string" ? body.ticker.trim().toLowerCase() : "";
  const note = kind === "api_waitlist" && typeof body?.note === "string" ? body.note.trim() : "";

  if (!EMAIL.test(email) || email.length > 254) return json({ ok: false, error: "invalid_email" }, 400);
  if (!KINDS.includes(kind)) return json({ ok: false, error: "invalid_kind" }, 400);
  if (!waitlist && !TICKER.test(ticker)) return json({ ok: false, error: "invalid_ticker" }, 400);
  if (kind === "alert" && !PUBLISHED.includes(ticker)) return json({ ok: false, error: "not_covered" }, 400);
  if (note.length > 500) return json({ ok: false, error: "note_too_long" }, 400);
  if (!(await emailAllowed(email))) return json({ ok: false, error: "rate_limited" }, 429);

  await db.insert(schema.emailCaptures).values({ email, ticker, kind, note: note || null }).onConflictDoNothing();
  const [row] = await db.select().from(schema.emailCaptures)
    .where(and(eq(schema.emailCaptures.email, email), eq(schema.emailCaptures.ticker, ticker), eq(schema.emailCaptures.kind, kind)));

  if (row && !row.confirmedAt) {
    try { await sendConfirmation({ id: row.id, email, ticker, kind }); }
    catch (e) { console.error("capture: confirmation failed", e); return json({ ok: false, error: "send_failed" }, 502); }
  }
  return json({ ok: true });
}
