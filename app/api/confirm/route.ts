import { and, eq, isNull } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { forgetUrl, whatIsSent, type CaptureKind } from "@/lib/email/send";
import { resultPage } from "@/lib/email/page";
import { readToken } from "@/lib/email/token";

export const dynamic = "force-dynamic";

// GET ?token= sets confirmedAt. The link is signed and valid for 48 hours.
// Result page: "Address confirmed", what will be sent and when, and the deletion link.
export async function GET(req: Request) {
  const t = readToken(new URL(req.url).searchParams.get("token"));
  if (!t || t.p !== "confirm") return resultPage("Link not valid", "This confirmation link is expired or incomplete. Confirmation links are valid for 48 hours.", 400);

  await db.update(schema.emailCaptures).set({ confirmedAt: new Date() })
    .where(and(eq(schema.emailCaptures.id, t.id), eq(schema.emailCaptures.email, t.e), isNull(schema.emailCaptures.confirmedAt)));
  const [row] = await db.select().from(schema.emailCaptures).where(and(eq(schema.emailCaptures.id, t.id), eq(schema.emailCaptures.email, t.e)));
  if (!row) return resultPage("Nothing to confirm", "No request matches this link. It may have been deleted.", 404);

  const when = row.kind === "alert"
    ? "Alert emails start in the next filing season, after the company's next Form 10-K or 10-Q."
    : "Nothing else is sent before then.";
  return resultPage(
    "Address confirmed",
    `This address receives ${whatIsSent(row.kind as CaptureKind, row.ticker)}. ${when} Every email carries a deletion link.`,
    200,
    { href: forgetUrl(row.email), label: "Delete this address and every record of it" },
  );
}
