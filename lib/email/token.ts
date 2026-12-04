import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Signed links. Confirm links expire after 48 hours; forget links never expire (every email carries one).
type Payload = { p: "confirm"; id: number; e: string; x: number } | { p: "forget"; e: string };

const secret = () => {
  const s = process.env.CAPTURE_SECRET;
  if (!s || s.length < 32) throw new Error("CAPTURE_SECRET must be set (32+ characters)");
  return s;
};
const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

export const CONFIRM_TTL_MS = 48 * 60 * 60 * 1000;

export function makeToken(p: Payload): string {
  const body = Buffer.from(JSON.stringify(p)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readToken(token: string | null): Payload | null {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = Buffer.from(sign(body)), given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString()) as Payload;
    if (p.p === "confirm" && Date.now() > p.x) return null;
    return p;
  } catch { return null; }
}
