import { SITE_NAME, SITE_URL } from "@/config/site";
import { INDICATOR_COPY } from "@/content/indicators";
import { definitionVersion, publishedCompanies } from "@/lib/ui/data";

export const dynamic = "force-static";

// Describes the pages and the citation format for language models. Lists pages, never figures.
export function GET() {
  const body = `# ${SITE_NAME}

> Four financial risk indicators per company, computed from Form 10-K and 10-Q filings in SEC EDGAR. Every figure names the XBRL tag, value, period and filing it comes from. No composite score, no estimated figure, no market price. A research tool, not investment advice.

## Pages
- ${SITE_URL}/<ticker>: one page per covered company (lowercase ticker). Latest filing, the four indicators with their thresholds, the previous filing's values, eight filings of history, a debt maturity schedule, and every source fact. Structured data: a schema.org Dataset in JSON-LD.
- ${SITE_URL}/methodology: formulas, thresholds, candidate tags and definition version (currently ${definitionVersion}).
- ${SITE_URL}/sitemap.xml: every company page.

## Indicators
${Object.entries(INDICATOR_COPY).map(([id, c]) => `- ${c.label} (${id}): ${c.why}`).join("\n")}

## Citation format
Plain text, no tracking parameter:
Capital spending vs operating cash flow: 78% (Northridge Materials Corporation, twelve months to 30 September 2026, Form 10-Q filed 4 November 2026). Source: ${SITE_URL}/nrmc

## Coverage
${publishedCompanies().length} companies. Systematic extraction and re-use of a substantial part of the database is not permitted (see ${SITE_URL}/terms).
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
