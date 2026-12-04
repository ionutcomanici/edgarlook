// Product name decided 4 December 2026; domain still undecided. Read both from here, never hardcode them elsewhere.
export const SITE_NAME = process.env.SITE_NAME ?? "Edgarlook";
export const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";
// Real name and email of the author, sent to SEC EDGAR on every request.
export const SEC_USER_AGENT = process.env.SEC_USER_AGENT ?? "";
