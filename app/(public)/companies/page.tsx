import type { Metadata } from "next";
import { CaptureForm } from "@/components/capture-form";
import { CompanyList } from "@/components/company-list";
import { PageShell } from "@/components/page-shell";
import { publishedCompanies } from "@/lib/ui/data";
import { longDate } from "@/lib/ui/format";

export const metadata: Metadata = {
  title: "Companies",
  description: "Every covered company with its latest Form 10-K or 10-Q. Figures are on each company's own page.",
  alternates: { canonical: "/companies" },
};

// Names, tickers and last filing only. A page listing every company with every figure is excluded on purpose.
export default function Companies() {
  const entries = publishedCompanies()
    .map((c) => ({ ticker: c.ticker, name: c.name, form: c.filing.type, filed: longDate(c.filing.filedOn) }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <PageShell crumbs={[["Home", "/"], ["Companies"]]} title="Companies" intro="Every covered company, with its latest filing. The four indicators and their sources are on each company's page.">
      <CompanyList entries={entries} />
      <section aria-labelledby="request" className="flex flex-col gap-3 border-t border-rule pt-8">
        <h2 id="request" className="font-display text-headline-lg">A company that is not listed</h2>
        <p className="max-w-3xl text-body-lg text-secondary-text">Coverage requests are counted and decide which companies are added next.</p>
        <CaptureForm kind="coverage_request" askTicker label="Ticker and email address" button="Request coverage" />
      </section>
    </PageShell>
  );
}
