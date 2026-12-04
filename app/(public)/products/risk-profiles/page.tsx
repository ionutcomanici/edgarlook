import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, Bell, Calculator, FileText, Link2, Quote, ScrollText } from "lucide-react";
import { IndicatorCard } from "@/components/indicator-card";
import { Band, NumberedCard, ProductHero } from "@/components/product-page";
import { exampleFor, publishedCompanies, unreportedExample } from "@/lib/ui/data";

export const metadata: Metadata = {
  title: "Risk Profiles",
  description: "Four balance-sheet and cash-flow ratios for every covered US-listed company, each traced to its tag and filing. Free, without an account.",
  alternates: { canonical: "/products/risk-profiles" },
};

const FIVE = [
  ["Value with its period", "Every figure carries the twelve months or the balance date it covers, in calendar months."],
  ["State", "Below threshold, above watch, above pressure, or not reported, always with its text."],
  ["Previous filing", "The same computation on the filing before, with the change."],
  ["Tags", "Every input with its XBRL tag, value and period."],
  ["Filing", "The accession number and a link to the filing on SEC EDGAR."],
];
const CELLS: [React.ComponentType<{ className?: string }>, string, string][] = [
  [FileText, "Filing details", "Form, filing date, period end and accession number."],
  [Calculator, "Base figures", "Cash, total debt, twelve-month operating cash flow and revenue."],
  [BarChart3, "Four indicators", "With thresholds, scale and source facts."],
  [Quote, "Citation", "A plain-text citation for every figure."],
  [Bell, "Alert field", "One email when the company files again."],
  [Link2, "Short address", "edgarlook/<ticker>, unchanged over time."],
];

export default function RiskProfiles() {
  const ex = exampleFor("debt_cash");
  const missing = unreportedExample();
  const count = publishedCompanies().length;
  return (
    <>
      <ProductHero
        name="Risk Profiles" status="Live" icon={<ScrollText aria-hidden className="size-4" />}
        title="A risk profile for every covered company"
        paragraph="A risk profile for every covered US-listed company: four balance-sheet and cash-flow ratios, each traced to the accounting tag and the filing it came from. Rebuilt after every 10-Q and 10-K. Free, without an account."
        primary={["Browse companies", "/companies"]} secondary={["Methodology", "/methodology"]}
        visual={ex ? <div className="grid grid-cols-1"><IndicatorCard company={ex.company} indicator={ex.indicator} openSources /></div> : null}
      />
      <Band label="On every indicator" title="Five things on every indicator">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FIVE.map(([t, d], i) => <NumberedCard key={t} n={i + 1} title={t}>{d}</NumberedCard>)}
        </div>
      </Band>
      {missing && (
        <Band label="Missing data" title="When a figure is missing" surface>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            <p className="text-body-lg">When no candidate tag reports a value, the card says so and names every tag tried, with the filing link. Nothing is estimated in its place. This card is from {missing.company.name}&apos;s latest filing.</p>
            <div className="grid grid-cols-1"><IndicatorCard company={missing.company} indicator={missing.indicator} /></div>
          </div>
        </Band>
      )}
      <Band label="Page layout" title="On every page" surface={!missing}>
        <div className="grid grid-cols-1 gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
          {CELLS.map(([Icon, t, d]) => (
            <div key={t} className="flex gap-3 bg-card p-5">
              <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-accent-solid" />
              <div><h3 className="text-title-md">{t}</h3><p className="text-body-sm text-secondary-text">{d}</p></div>
            </div>
          ))}
        </div>
      </Band>
      <section className="mx-auto flex max-w-page flex-col items-start justify-between gap-4 px-page-margin-mobile py-12 sm:flex-row sm:items-center sm:px-page-margin">
        <p className="font-display text-headline-lg">{count} companies covered</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/companies" className="inline-flex h-12 items-center bg-accent-solid px-4 text-label-lg text-white hover:bg-accent-hover">Browse companies</Link>
          <Link href="/coverage" className="inline-flex h-12 items-center border border-input bg-card px-4 text-label-lg hover:bg-fill">Request coverage</Link>
        </div>
      </section>
    </>
  );
}
