import type { Metadata } from "next";
import { CopyButton } from "@/components/copy-button";
import { PageShell, Section, prose } from "@/components/page-shell";
import { SITE_URL } from "@/config/site";
import { citation, filingCitation } from "@/lib/ui/citation";
import { exampleFor } from "@/lib/ui/data";
import { INDICATOR_ORDER } from "@/lib/indicators/definitions";

export const metadata: Metadata = {
  title: "Citation format",
  description: "The exact plain-text citation for every figure, with examples from real companies.",
  alternates: { canonical: "/citation" },
};

export default function Citation() {
  const examples = INDICATOR_ORDER.map((id) => exampleFor(id)).filter((x) => x !== null);
  const first = examples[0];
  return (
    <PageShell crumbs={[["Home", "/"], ["Citation format"]]} title="Citation format" intro="Every figure has a plain-text citation: the indicator, its value, the company, the period, the filing, and the page address.">
      <Section title="Format">
        <p className="max-w-3xl font-mono text-mono-md">{"{Indicator}: {value} ({company}, {period}, Form {type} filed {date}). Source: "}{SITE_URL}{"/{ticker}"}</p>
      </Section>
      <Section title="Examples from real companies">
        <ul className="flex flex-col divide-y divide-rule border border-rule bg-card">
          {examples.map(({ company, indicator }) => (
            <li key={indicator.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-mono-sm">{citation(company, indicator)}</p>
              <CopyButton text={citation(company, indicator)} />
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Rules">
        <ol className="ml-5 flex max-w-3xl list-decimal flex-col gap-3 text-body-lg">
          <li>No tracking parameter. The address is the plain company page; visits from citations are counted from that address alone.</li>
          <li>The address never changes. <span className="font-mono text-mono-md">{SITE_URL}/{"{ticker}"}</span> stays the canonical page for the company.</li>
          <li>The filing itself can be cited alongside, with its accession number, so a reader can check the figure at the source{first ? ":" : "."}</li>
        </ol>
        {first && <p className={`${prose} font-mono text-mono-sm`}>{filingCitation(first.company)}</p>}
      </Section>
    </PageShell>
  );
}
