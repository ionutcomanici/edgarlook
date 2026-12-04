import "server-only";
import { SITE_NAME, SITE_URL } from "@/config/site";
import { db, schema } from "@/lib/db";
import { makeToken } from "./token";

export type CaptureKind = "alert" | "coverage_request" | "pro_waitlist" | "api_waitlist";

// Phase one sends two kinds of email: the confirmation after a form, and a deletion link on request.
// Through Resend's HTTP API. Without RESEND_API_KEY outside production, the message is printed to the console.

export const forgetUrl = (email: string) => `${SITE_URL}/forget?token=${makeToken({ p: "forget", e: email })}`;

/** What a confirmed address receives, in one descriptive clause. Shared with the confirmation page. */
export function whatIsSent(kind: CaptureKind, ticker: string): string {
  const T = ticker.toUpperCase();
  switch (kind) {
    case "alert": return `an email when ${T} files a new Form 10-K or 10-Q, with each indicator's previous and new value`;
    case "coverage_request": return `an email when ${T} is added to ${SITE_NAME}`;
    case "pro_waitlist": return `an email when the Pro plan opens`;
    case "api_waitlist": return `an email when the data API and AI connectors open`;
  }
}

async function deliver(to: string, subject: string, text: string, html: string, log: { ticker: string | null; kind: string }) {
  let status = "sent", providerId: string | null = null;
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY is not set");
    console.log(`\n[dev email] to ${to}\nSubject: ${subject}\n\n${text}\n`);
    status = "dev-console";
  } else {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text, html, headers: { "List-Unsubscribe": `<${forgetUrl(to)}>` } }),
    });
    const body = (await res.json().catch(() => ({}))) as { id?: string };
    status = res.ok ? "sent" : `failed ${res.status}`;
    providerId = body.id ?? null;
  }
  await db.insert(schema.emailLog).values({ email: to, ticker: log.ticker, kind: log.kind, status, providerId });
  if (status.startsWith("failed")) throw new Error(`Resend ${status}`);
}

export async function sendConfirmation(c: { id: number; email: string; ticker: string; kind: CaptureKind }) {
  const confirm = `${SITE_URL}/api/confirm?token=${makeToken({ p: "confirm", id: c.id, e: c.email, x: Date.now() + 48 * 3600_000 })}`;
  const forget = forgetUrl(c.email);
  const what = whatIsSent(c.kind, c.ticker);
  const subject = c.kind === "pro_waitlist" || c.kind === "api_waitlist"
    ? `${SITE_NAME}: confirmation`
    : `${SITE_NAME}: confirmation for ${c.ticker.toUpperCase()}`;
  // Body sentences describe; only link labels name an action (Confirm address, Delete this address).
  const text = [
    `This address was entered on ${SITE_NAME} to receive ${what}.`,
    `Nothing is sent to it until it is confirmed. The confirmation link is valid for 48 hours.`,
    ``,
    `Confirm address: ${confirm}`,
    ``,
    `If the address was entered by someone else, no further email follows.`,
    `Delete this address and every record of it: ${forget}`,
  ].join("\n");
  const html = `<p>This address was entered on ${SITE_NAME} to receive ${what}.</p>
<p>Nothing is sent to it until it is confirmed. The confirmation link is valid for 48 hours.</p>
<p><a href="${confirm}">Confirm address</a></p>
<p style="color:#3F4945;font-size:13px">If the address was entered by someone else, no further email follows.<br><a href="${forget}">Delete this address and every record of it</a></p>`;
  await deliver(c.email, subject, text, html, { ticker: c.ticker, kind: "confirmation" });
}

export async function sendForgetLink(email: string) {
  const forget = forgetUrl(email);
  const subject = `${SITE_NAME}: deletion link`;
  const text = [
    `A deletion link was requested for this address on ${SITE_NAME}.`,
    `The link removes the address from every request and from the email log.`,
    ``,
    `Delete this address and every record of it: ${forget}`,
    ``,
    `If the request was made by someone else, nothing changes until the link is opened.`,
  ].join("\n");
  const html = `<p>A deletion link was requested for this address on ${SITE_NAME}.</p>
<p>The link removes the address from every request and from the email log.</p>
<p><a href="${forget}">Delete this address and every record of it</a></p>
<p style="color:#3F4945;font-size:13px">If the request was made by someone else, nothing changes until the link is opened.</p>`;
  await deliver(email, subject, text, html, { ticker: null, kind: "forget_link" });
}
