import type { Company } from "@/lib/contract";
import { SITE_NAME, SITE_URL } from "@/config/site";
import { INDICATOR_COPY } from "@/content/indicators";

/**
 * schema.org Dataset for one company page: indicator values, source tags, accession number, definition version.
 * Built from data/companies.json only.
 */
export function companyDataset(c: Company, definitionVersion: string) {
  const url = `${SITE_URL}/${c.ticker}`;
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    "@id": url,
    url,
    name: `${c.name} (${c.ticker.toUpperCase()}): financial risk indicators from Form ${c.filing.type}`,
    description: `Four financial risk indicators for ${c.name} computed from its Form ${c.filing.type} filed ${c.filing.filedOn} (accession ${c.filing.accessionNumber}), with the SEC EDGAR XBRL tag and value behind each input.`,
    creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    isAccessibleForFree: true,
    license: `${SITE_URL}/terms`,
    version: definitionVersion,
    dateModified: c.filing.filedOn,
    temporalCoverage: c.filing.periodEnd,
    isBasedOn: { "@type": "CreativeWork", name: `Form ${c.filing.type}, accession ${c.filing.accessionNumber}`, url: c.filing.url },
    identifier: c.filing.accessionNumber,
    variableMeasured: c.indicators.map((i) => ({
      "@type": "PropertyValue",
      propertyID: i.id,
      name: INDICATOR_COPY[i.id].label,
      value: i.value,
      description: [
        `${i.display ?? "Not reported"} · ${i.period} · status ${i.status}`,
        i.formula,
        ...i.inputs.map((x) => `${x.label}: ${x.tag ?? "not reported"} = ${x.value ?? "null"} (${x.period})`),
        i.note,
      ].filter(Boolean).join(". "),
      unitText: i.id === "margin_compression" ? "percentage points" : i.id === "debt_cash" ? "ratio" : "ratio (decimal)",
    })),
  };
}

/** Safe for a <script type="application/ld+json">: no "</script>" can close the tag early. */
export const jsonLd = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");
