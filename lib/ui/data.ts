import "server-only";
import type { Company, DataFile } from "@/lib/contract";
import { PUBLISHED, RESERVED } from "@/config/companies";
import data from "@/data/companies.json";

// Server-only: the full file never reaches a client bundle; each page receives its own company.
const file = data as DataFile;

export const generatedAt = file.generatedAt;
export const definitionVersion = file.definitionVersion;

export function publishedCompanies(): Company[] {
  for (const t of PUBLISHED) if (RESERVED.includes(t)) throw new Error(`Ticker "${t}" collides with a reserved route`);
  return file.companies.filter((c) => PUBLISHED.includes(c.ticker));
}

export const getCompany = (ticker: string) => publishedCompanies().find((c) => c.ticker === ticker.toLowerCase()) ?? null;

/** Names and tickers only, for search: never figures. */
export const searchEntries = () => publishedCompanies().map((c) => ({ ticker: c.ticker, name: c.name }));

/** Status line facts for the footer, both from data. */
export function siteStatus() {
  const cs = publishedCompanies();
  const last = cs.map((c) => c.filing.filedOn).sort().at(-1) ?? null;
  return { companies: cs.length, lastFiling: last, definitionVersion };
}

/** First published company whose indicator has a value, for examples on methodology and product pages. */
export function exampleFor(id: Company["indicators"][number]["id"]) {
  for (const c of publishedCompanies()) {
    const i = c.indicators.find((x) => x.id === id);
    if (i && i.value !== null) return { company: c, indicator: i };
  }
  return null;
}

/** First published company with an unreported indicator, if any. */
export function unreportedExample() {
  for (const c of publishedCompanies()) {
    const i = c.indicators.find((x) => x.status === "unreported");
    if (i) return { company: c, indicator: i };
  }
  return null;
}
