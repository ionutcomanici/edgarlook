# Design decisions taken after the specification (4 December 2026)

These override `Development specification.md` until the author merges them into it.

## Visual tokens (session 5)
- Tokens come from `ledgerline_company_dossier_unified.html` (light theme only); they live in `tailwind.config.ts`.
- Page background `#FBF9F6` (not white); cards `#FFFFFF`.
- Secondary text `#3F4945`, token `text-secondary-text` (8.9:1), never lighter. The spec now says the same.
- Fonts: Libre Baskerville 700 for display and section headlines; Merriweather Sans for body, titles, labels and metrics; Red Hat Mono for figures, tags, accession numbers and citations.
- Type scale with mobile variants (`display-lg-mobile`, `metric-lg-mobile`) below 640 px; page margin 16 px on mobile, 32 px from 640 px; max width 1160 px.
- Square corners everywhere, buttons included. No shadows.
- Buttons and inputs 48 px high; button horizontal padding 10 px; button text matches input text size; outline button hover fill `#EFEEEB`.

## Company page (sessions 6–7)
| Topic | Decision | Spec said |
| --- | --- | --- |
| ⓘ tooltip next to card titles | Keep: shows the why-it-matters sentence. The collapsible stays as well. | No tooltips |
| Card order | Fixed: capex_ocf, debt_cash, maturities_liquidity, margin_compression | same |
| Period tabs and historical charts | Show now, free | Previous filing free, history in phase two |
| Causal actor map, investor linkages | Dropped (out of scope) | same |
| Pricing | Pricing page shown now, without a payment button | No pricing in phase one |
| Period labels | Short tag ("TTM · 30 Sep 2026", "At 30 Sep 2026", "vs 3-yr mean") with ⓘ; the tooltip carries the full period label | Full period label always visible |
| Margin bar scale | −7.5 to +7.5 pp | same |
| Status badges | Tinted fill (status tint background, on-tint text, 6 px square) | Outline only |
| Negative numbers | Typographic minus "−" | same |

## Accessibility (every component)
- Focus: one rule in `globals.css` for every interactive element: 2 px `#004535` outline, 2 px offset, keyboard only (`:focus-visible`). Components never remove it; the Command search field shows it on its wrapper.
- Contrast (WCAG 2.1 AA, checked): body text 16.3:1, secondary text 8.9:1, white on accent button 11.0:1, every status badge text on its tint ≥ 7.2:1, watch and pressure text on the page ≥ 6.1:1.
- Control borders (inputs, outline buttons) use `#6F7974` (4.5:1 against white); 1 px structural rules stay `#BFC9C3` because they are not controls.
- Status is never colour alone: every square or bar has its text ("Above watch", "watch 35%").
- Touch targets: buttons and inputs 48 px high.
- Reduced motion: transitions and animations off under `prefers-reduced-motion`.
- The ⓘ tooltip opens on hover, on keyboard focus and on tap; its text is also inside the collapsible so it is in the static HTML.
- Decorative icons carry `aria-hidden`; icon-only buttons carry an `aria-label`.
- Still to do on real pages (sessions 7–8): skip link to main content, one `h1` per page, `lang="en"`, labelled email field, `aria-expanded` on the collapsible (Radix provides it).

## Name
- Product name: Edgarlook (in `config/site.ts`). The mockup's "Ledgerline" is replaced by `SITE_NAME` everywhere. Domain still undecided.

## Composites (session 6)
The spec allowed five composites; the decisions above need more. Current set, all in `components/`:
- Decided in the spec: `ProductsMenu` (header Products panel, three product cards with token-drawn thumbnails, Resources column) and `SinceLastFiling`. Any further composite needs a decision.
- `PageHeader` and `FigureStrip` (`page-header.tsx`): breadcrumb, identity, filing, citation, status summary; cash, debt, TTM OCF, TTM revenue with change vs the previous filing.
- `IndicatorCard`: four rows on a CSS subgrid (header, value, scale, sources) so every row lines up across a row of cards whatever the note length. Collapsible content is force-mounted, so it is in the static HTML while closed.
- `ThresholdTrack`: the only hand-drawn scale. Values beyond the scale fill to the end and the value text carries ›.
- `DataTable`: filing history with status square and text in every cell.
- `CopyButton`.
- New: `StatusBadge` (tinted), `InfoTip` (hover, focus, tap; Escape closes), `PeriodTabs` (all panels server-rendered, arrow-key navigation), `LiquidityChart` and `MaturityWallChart` (`charts.tsx`; below ~460 px the chart scrolls inside its card so axis text stays readable).
- Specimen with every state and edge case: `/specimen/composites`.
- `SinceLastFiling` (`since-last-filing.tsx`, added after session 7): "What changed since the previous filing", once, between the company header and the period tabs, for the latest filing only. Title from `history[1].filing`; one row per indicator in fixed order (label, previous → current, state change as "watch to pressure"); unchanged rows in secondary text; one sentence when no state changed; absent when no indicator has a `previous`. Reads only fields already in the contract. Server component, in the static HTML.

## History: open decision (reopened 4 December 2026)
- Earlier the same day history was decided free. The spec update reopens it: the company page keeps its eight public period tabs as they are, and /pricing lists "full filing history" under Pro until the author decides. Not resolved in a session.

## Navigation and pages (spec update, 4 December 2026)
- Navigation is pages, never anchors. Header, 64 px: wordmark, Products (opens `ProductsMenu`), Methodology, Pricing; right side Search button and primary "Create a free alert" → /pricing. No top bar; freshness and definition version move to the footer.
- Footer: five columns (Brand with status line from data, Product, Methodology, Resources, Legal) and a bottom line with the definition version.
- New pages, all static with one h1, title, description, canonical and breadcrumb: /products, /products/risk-profiles, /products/alerts, /products/api, /companies, /pricing (rewritten), /methodology (rewritten) and /methodology/<id> ×4, /methodology/tags, /release-notes, /principles, /citation, /coverage, /forget, confirmation result, 404.
- Example figures on these pages come from a real published company; tag lists, thresholds and formulas render from `lib/indicators/definitions.ts`.
- Capture kinds: `alert`, `coverage_request`, `pro_waitlist`, `api_waitlist`; `email_captures.note` (api_waitlist only, 500 characters).
- Session 11 is split into 11a (methodology pages), 11b (products menu, product pages, pricing, companies), 11c (release notes, principles, citation, coverage, utility pages, terms, privacy).

## Conflicts noticed in the spec update, not resolved
- Product page hero background is given as `#FAFAFA`; the surface token is `#F5F3F0`. Building will use the token unless the author says otherwise.
- The header's "Create a free alert" links to /pricing, while the alert form lives on /products/alerts and company pages.
- Built before this update and now out of line with it: the current /pricing (history listed under Free, no waitlist form), /methodology (one page), the header (anchor link /#companies, no Products menu or Search button) and the footer (three columns).

## Open source, no paid plan (5 December 2026)
- The paid plan is removed. /pricing redirects (308) to /open-source, which links the public repository (MIT licence) and Ko-fi for voluntary support of running costs. Support changes nothing on the site.
- Header: Methodology, Open source; "Create a free alert" goes to /products/alerts#alert-form. Footer: "Filing alerts" and "Open source and support".
- `pro_waitlist` is no longer accepted by /api/capture; the enum value stays in the database for existing rows.
- This supersedes the open decision on history and everything about Pro in the specification: all history is free because nothing is paid.
- `data/companies.json` is generated, not committed to the public repository (`.gitignore`); deployments still include it.
