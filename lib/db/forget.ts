import "server-only";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { emailCaptures, emailLog } from "./schema";

/**
 * The only deletion path. Deletes every row holding the address and nulls it in the email log.
 * Phase two extends this function to its new tables (alert_subscriptions, user_notes, alert_outbox,
 * login_tokens, users); there is never a second deletion path.
 */
export async function forgetSubscriber(email: string): Promise<{ captures: number; logRows: number }> {
  const address = email.trim().toLowerCase();
  return db.transaction(async (tx) => {
    const captures = await tx.delete(emailCaptures).where(eq(emailCaptures.email, address)).returning({ id: emailCaptures.id });
    const logRows = await tx.update(emailLog).set({ email: null }).where(eq(emailLog.email, address)).returning({ id: emailLog.id });
    return { captures: captures.length, logRows: logRows.length };
  });
}
