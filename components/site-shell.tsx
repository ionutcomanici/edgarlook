import Link from "next/link";
import { SITE_NAME } from "@/config/site";
import { SiteHeader } from "@/components/site-header";
import { searchEntries, siteStatus } from "@/lib/ui/data";
import { longDate } from "@/lib/ui/format";

export function SkipLink() {
  return (
    <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-accent-solid focus:px-4 focus:py-3 focus:text-label-lg focus:text-white">
      Skip to main content
    </a>
  );
}

export function Header() {
  return <SiteHeader siteName={SITE_NAME} entries={searchEntries()} />;
}

const COLUMNS: { title: string; links: [string, string][] }[] = [
  { title: "Product", links: [["/companies", "Companies"], ["/products/alerts", "Filing alerts"], ["/coverage", "Request coverage"]] },
  { title: "Methodology", links: [["/methodology", "Overview"], ["/methodology/capex_ocf", "Capital spending vs operating cash flow"], ["/methodology/debt_cash", "Debt vs cash"], ["/methodology/maturities_liquidity", "Maturities vs liquidity"], ["/methodology/margin_compression", "Operating margin compression"], ["/methodology/tags", "Tag mapping"]] },
  { title: "Resources", links: [["/open-source", "Open source and support"], ["/principles", "Honest by design"], ["/release-notes", "Release notes"], ["/citation", "Citation format"]] },
  { title: "Legal", links: [["/terms", "Terms"], ["/privacy", "Privacy"], ["/forget", "Delete my data"]] },
];

/** Five columns: brand with a status line from data, then Product, Methodology, Resources, Legal. */
export function SiteFooter() {
  const s = siteStatus();
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex max-w-page flex-col gap-10 px-page-margin-mobile py-12 sm:px-page-margin">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-12">
          <div className="col-span-2 flex flex-col gap-4 md:col-span-4">
            <Link href="/" className="inline-flex w-fit items-center gap-2.5">
              <span aria-hidden className="inline-flex size-4 items-center justify-center bg-accent-solid"><span className="size-1.5 bg-white" /></span>
              <span className="font-display text-headline-md">{SITE_NAME}</span>
            </Link>
            <p className="max-w-sm text-body-sm text-secondary-text">Four financial risk indicators per company, computed from Form 10-K and 10-Q filings in SEC EDGAR, each traced to its tag and filing.</p>
            <p className="flex w-fit items-center gap-2.5 border border-rule bg-surface px-3.5 py-2.5 font-mono text-mono-sm">
              <span aria-hidden className="size-2 shrink-0 bg-accent-solid" />
              {s.companies} companies{s.lastFiling ? ` · last filing processed ${longDate(s.lastFiling)}` : ""}
            </p>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title} className="flex flex-col gap-3 md:col-span-2">
              <h2 className="text-label-sm uppercase text-secondary-text">{c.title}</h2>
              <ul className="flex flex-col gap-2 text-body-sm">
                {c.links.map(([href, label]) => (
                  <li key={href}><Link href={href} className="underline underline-offset-4 hover:text-accent-solid">{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-col items-start justify-between gap-4 border-t border-rule pt-6 sm:flex-row sm:items-center">
          <p className="text-body-sm text-secondary-text">© 2026 {SITE_NAME} · A research tool built on public SEC filings. Not investment advice.</p>
          <span className="font-mono text-mono-sm text-secondary-text">Definition {s.definitionVersion} · Source: sec.gov/edgar · US GAAP XBRL</span>
        </div>
      </div>
    </footer>
  );
}
