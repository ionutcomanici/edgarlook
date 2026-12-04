// Composite specimen on fake data (session 6): every state, every edge case. Not linked, not indexed.
import type { Metadata } from "next";
import type { Company } from "@/lib/contract";
import { LiquidityChart, MaturityWallChart } from "@/components/charts";
import { DataTable } from "@/components/data-table";
import { IndicatorCard } from "@/components/indicator-card";
import { FigureStrip, PageHeader } from "@/components/page-header";
import { PeriodTabs } from "@/components/period-tabs";
import { quarterShort } from "@/lib/ui/format";
import { SinceLastFiling } from "@/components/since-last-filing";
import { edge, nrmc } from "./fixtures";

// Three fake cases for SinceLastFiling, derived from nrmc by changing only the previous filing's states.
const [h0, h1] = nrmc.history;
const twoChanges: Company = {
  ...nrmc,
  history: [h0, { ...h1, indicators: h1.indicators.map((x, n) => (n === 0 ? { ...x, status: "ok" as const } : x)) }],
};
const noChange: Company = {
  ...nrmc,
  history: [h0, { ...h1, indicators: h1.indicators.map((x, n) => ({ ...x, status: h0.indicators[n].status })) }],
};
const noPrevious: Company = { ...nrmc, indicators: nrmc.indicators.map((x) => ({ ...x, previous: null })), history: [h0] };

export const metadata: Metadata = { robots: { index: false, follow: false } };

function Snapshot({ c, i }: { c: Company; i: number }) {
  const h = c.history[i], prev = c.history[i + 1] ?? null;
  return (
    <div className="flex flex-col gap-6">
      <FigureStrip now={h.denominators} prev={prev?.denominators ?? null} prevLabel={prev?.label ?? null} />
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
        {h.indicators.map((ind) => <IndicatorCard key={ind.id} company={c} indicator={ind} filing={h.filing} />)}
      </div>
    </div>
  );
}

export default function Composites() {
  return (
    <main className="mx-auto flex max-w-page flex-col gap-section px-page-margin-mobile py-10 sm:px-page-margin">
      <section className="flex flex-col gap-6">
        <PageHeader company={nrmc} />
        <PeriodTabs labels={nrmc.history.map((h) => `${quarterShort(h.label)} · ${h.filing.type}`)} panels={nrmc.history.map((_, i) => <Snapshot key={i} c={nrmc} i={i} />)} />
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="border-b border-rule pb-3 font-display text-headline-md">Historical charts</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <LiquidityChart history={nrmc.history} />
          <MaturityWallChart wall={nrmc.maturities} cash={nrmc.denominators.cash} />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="border-b border-rule pb-3 font-display text-headline-md">Filing history and tag provenance</h2>
        <DataTable history={nrmc.history} />
      </section>

      <section className="flex flex-col gap-6 border-t-4 border-foreground pt-6">
        <h2 className="font-display text-headline-lg">Since the previous filing: three cases</h2>
        <div data-case="two-changes" className="flex flex-col gap-2"><p className="text-label-sm uppercase text-secondary-text">Case 1 · two state changes</p><SinceLastFiling company={twoChanges} /></div>
        <div data-case="no-change" className="flex flex-col gap-2"><p className="text-label-sm uppercase text-secondary-text">Case 2 · no state change</p><SinceLastFiling company={noChange} /></div>
        <div data-case="no-previous" className="flex flex-col gap-2"><p className="text-label-sm uppercase text-secondary-text">Case 3 · no previous filing (block absent below)</p><SinceLastFiling company={noPrevious} /></div>
      </section>

      <section className="flex flex-col gap-6 border-t-4 border-foreground pt-6">
        <h2 className="font-display text-headline-lg">Edge cases</h2>
        <p className="text-body-md text-secondary-text">Negative operating cash flow, unreported debt, a ratio beyond the scale, a margin beyond the scale, and a missing maturity schedule.</p>
        <PageHeader company={edge} />
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
          {edge.indicators.map((ind) => <IndicatorCard key={ind.id} company={edge} indicator={ind} />)}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <MaturityWallChart wall={edge.maturities} cash={edge.denominators.cash} />
        </div>
      </section>
    </main>
  );
}
