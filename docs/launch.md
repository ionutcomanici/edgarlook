# Launch checklist (session 12)

## Vercel Firewall
- Rate-limit rule: 60 requests per minute per IP on every path except `/_next/*`, `/api/*`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`; action 429. The middleware keeps the same limit per instance as a fallback.
- Log review: search function logs for `"event":"trap_hit"` (requests to `/export-all`).

## Databases (provisioned 4 December 2026)
- Neon resource `edgarlook-db`, connected to the Vercel project `edgarlook`. Production uses its main branch; Preview deployments get their own Neon branches.
- Local development uses the local Postgres `edgarlook_dev` (`DATABASE_URL` in `.env.local`), so development never touches production data.
- Never run `vercel env pull` into `.env.local`: Vercel's Development value of `DATABASE_URL` is the production branch. Pull into a temporary file instead.
- Migrations: `npx drizzle-kit migrate` with `DATABASE_URL` set to the target. Production migrated on 4 December 2026 (email_captures, email_log).

## Environment variables still to set in Vercel (Production)
- `SITE_URL` (the real domain), `SITE_NAME`, `SEC_USER_AGENT`, `CAPTURE_SECRET` (new random value, not the local one), `EMAIL_FROM` (an address on the domain verified in Resend). `RESEND_API_KEY` comes from the Resend integration.

## Resend (deferred, 4 December 2026)
- Terms accepted in Vercel. Not provisioned: the integration requires the sending domain, which is not chosen yet.
- When the domain exists: `vercel integration add resend --name edgarlook-email --meta domain=<domain> --meta region=eu-west-1 --no-env-pull`, add Resend's DNS records, set `EMAIL_FROM` to an address on that domain.
- Until then the capture flow works but no real email leaves: in production, `/api/capture` returns `send_failed` because `RESEND_API_KEY` is missing. Session 10's "receive" acceptance is open until then.

## Launch, 4 December 2026
- Production: https://edgarlook.vercel.app (Vercel project ionutcomanicis-projects/edgarlook). Deployed from the local folder with `vercel deploy --prod`; `.vercelignore` keeps `.env*` and local outputs out of the upload.
- Checked in production: /, /aapl, /msft, /methodology, /pricing, /terms, /privacy, robots.txt, sitemap.xml, llms.txt return 200; /nvda shows the not-covered page; /specimen pages are 404 in production; canonical, sitemap and citations use https://edgarlook.vercel.app; all 16 SEC filing links on the two company pages return 200.
- Production env set: SITE_NAME, SITE_URL, CAPTURE_SECRET (new value). DATABASE_URL from the Neon integration.

## Still open after launch
1. Resend: until it is provisioned, every form in production answers "The request could not be recorded", so no capture can arrive. The spec's next trigger (confirmed captures) depends on it.
2. Vercel Firewall rate-limit rule (dashboard): 60 requests per minute per IP, rules above.
3. Domain, then SITE_URL and EMAIL_FROM on it.
4. Legal review of /terms and /privacy.
5. Gate A for the other 10 companies, then add each ticker to PUBLISHED.
6. Gate B design pass on phone and laptop.
