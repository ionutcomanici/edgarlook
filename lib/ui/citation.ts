import type { Company, Indicator } from "@/lib/contract";
import { SITE_URL } from "@/config/site";
import { INDICATOR_COPY } from "@/content/indicators";
import { longDate } from "./format";

/** Exact citation string from the specification. Plain text, no tracking parameter. */
export function citation(c: Company, i: Indicator, filing = c.filing): string {
  const period = i.period.charAt(0).toLowerCase() + i.period.slice(1);
  const value = i.display ?? "not reported";
  return `${INDICATOR_COPY[i.id].label}: ${value} (${c.name}, ${period}, Form ${filing.type} filed ${longDate(filing.filedOn)}). Source: ${SITE_URL}/${c.ticker}`;
}

export const filingCitation = (c: Company, filing = c.filing) =>
  `${c.name}, Form ${filing.type} filed ${longDate(filing.filedOn)}, period ended ${longDate(filing.periodEnd)}, accession ${filing.accessionNumber}. Source: ${SITE_URL}/${c.ticker}`;
