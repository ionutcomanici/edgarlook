import { forgetSubscriber } from "@/lib/db/forget";
import { json } from "@/lib/api/limits";
import { readToken } from "@/lib/email/token";

export const dynamic = "force-dynamic";

// The /forget page posts the token here. forgetSubscriber is the only deletion path.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { token?: unknown } | null;
  const t = readToken(typeof body?.token === "string" ? body.token : null);
  if (!t || t.p !== "forget") return json({ ok: false, error: "invalid_token" }, 400);
  const removed = await forgetSubscriber(t.e);
  return json({ ok: true, removed });
}

// Older links and mail clients' one-click unsubscribe land on the page, which asks before deleting nothing:
// the page itself posts the token on load, so the result is the same.
export function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") ?? "";
  return Response.redirect(new URL(`/forget?token=${encodeURIComponent(token)}`, req.url), 303);
}
