import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Company } from "@/lib/contract";
import { SITE_NAME } from "@/config/site";
import { LiquidityChart, MaturityWallChart } from "@/components/charts";
import { CaptureForm } from "@/components/capture-form";
import { CopyButton } from "@/components/copy-button";
import { DataTable } from "@/components/data-table";
import { IndicatorCard } from "@/components/indicator-card";
import { FigureStrip, PageHeader } from "@/components/page-header";
import { PeriodTabs } from "@/components/period-tabs";
import { SinceLastFiling } from "@/components/since-last-filing";
import { citation } from "@/lib/ui/citation";
import { definitionVersion, getCompany, publishedCompanies } from "@/lib/ui/data";
import { companyDataset, jsonLd } from "@/lib/ui/json-ld";
import { longDate, quarterShort } from "@/lib/ui/format";

// Static: one page per published company, nothing rendered at request time.
export const dynamicParams = false;
export const generateStaticParams = () => publishedCompanies().map((c) => ({ ticker: c.ticker }));

type Props = { params: Promise<{ ticker: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCompany((await params).ticker);
  if (!c) return {};
  return {
    title: `${c.name} (${c.ticker.toUpperCase()}) · Form ${c.filing.type}`,
    description: `Four financial risk indicators for ${c.name} computed from its Form ${c.filing.type} filed ${longDate(c.filing.filedOn)}, with every source tag and value from SEC EDGAR.`,
    // Canonical is /<ticker>, never changed.
    alternates: { canonical: `/${c.ticker}` },
    other: { "definition-version": definitionVersion },
  };
}

function Snapshot({ c, i }: { c: Company; i: number }) {
  const h = c.history[i], prev = c.history[i + 1] ?? null;
  return (
    <div className="flex flex-col gap-6">
      {i > 0 && (
        <p className="text-body-sm text-secondary-text">
          Form {h.filing.type} filed {longDate(h.filing.filedOn)}, period ended {longDate(h.filing.periodEnd)} ·{" "}
          <a href={h.filing.url} className="text-accent-solid underline underline-offset-4">Open SEC filing <span className="font-mono text-mono-sm">{h.filing.accessionNumber}</span></a>
        </p>
      )}
      <FigureStrip now={h.denominators} prev={prev?.denominators ?? null} prevLabel={prev?.label ?? null} />
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
        {h.indicators.map((ind) => <IndicatorCard key={ind.id} company={c} indicator={ind} filing={h.filing} />)}
      </div>
    </div>
  );
}

export default async function CompanyPage({ params }: Props) {
  const c = getCompany((await params).ticker);
  if (!c) notFound();
  const wrap = "mx-auto flex max-w-page flex-col px-page-margin-mobile sm:px-page-margin";
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(companyDataset(c, definitionVersion)) }} />
      <section className="border-b border-rule">
        <div className={`${wrap} gap-6 py-8`}>
          <PageHeader company={c} />
          <SinceLastFiling company={c} />
          <PeriodTabs
            labels={c.history.map((h) => `${quarterShort(h.label)} · ${h.filing.type}`)}
            panels={c.history.map((_, i) => <Snapshot key={i} c={c} i={i} />)}
          />
        </div>
      </section>

      <section className={`${wrap} gap-6 py-section`} aria-labelledby="charts">
        <h2 id="charts" className="border-b border-rule pb-3 font-display text-headline-md">Historical charts</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <LiquidityChart history={c.history} />
          <MaturityWallChart wall={c.maturities} cash={c.denominators.cash} />
        </div>
      </section>

      <section className={`${wrap} gap-4 pb-section`} aria-labelledby="history">
        <h2 id="history" className="border-b border-rule pb-3 font-display text-headline-md">Filing history and tag provenance</h2>
        <DataTable history={c.history} />
      </section>

      <section className={`${wrap} gap-4 pb-section`} aria-labelledby="alert">
        <h2 id="alert" className="border-b border-rule pb-3 font-display text-headline-md">Filing alert</h2>
        <p className="max-w-2xl text-body-md text-secondary-text">
          One email when {c.name} files a new Form 10-K or 10-Q, with each indicator&apos;s previous and new value. The address receives nothing before it is confirmed.
        </p>
        <CaptureForm ticker={c.ticker} kind="alert" label={`Filing alert for ${c.ticker.toUpperCase()}`} button="Send confirmation link" />
      </section>

      <section className={`${wrap} gap-4 pb-section`} aria-labelledby="cite">
        <h2 id="cite" className="border-b border-rule pb-3 font-display text-headline-md">Citations</h2>
        <ul className="flex flex-col divide-y divide-rule border border-rule bg-card">
          {c.indicators.map((i) => (
            <li key={i.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-mono-sm">{citation(c, i)}</p>
              <CopyButton text={citation(c, i)} />
            </li>
          ))}
        </ul>
        <p className="text-body-sm text-secondary-text">
          <Link href="/" className="underline underline-offset-4 hover:text-accent-solid">{SITE_NAME}</Link> computes four risk indicators from each company&apos;s own SEC filings and shows every tag and value behind them.
        </p>
      </section>
    </>
  );
}
