import { ChevronDown } from "lucide-react";
import type { Company, Indicator } from "@/lib/contract";
import { INDICATOR_COPY } from "@/content/indicators";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CopyButton } from "@/components/copy-button";
import { InfoTip } from "@/components/info-tip";
import { StatusBadge } from "@/components/status-badge";
import { ThresholdTrack } from "@/components/threshold-track";
import { citation } from "@/lib/ui/citation";
import { change, full, quarterShort, shortPeriod } from "@/lib/ui/format";
import { cn } from "@/lib/utils";

export function IndicatorCard({ company, indicator: i, filing = company.filing, openSources = false }: { company: Company; indicator: Indicator; filing?: Company["filing"]; openSources?: boolean }) {
  const copy = INDICATOR_COPY[i.id];
  const firstTag = i.inputs.find((x) => x.tag)?.tag;
  const prev = i.previous;
  // Beyond the drawn scale: the band fills to the end and the value text carries ›.
  const beyond = i.value !== null && (i.id === "margin_compression" ? Math.abs(i.value) > 7.5 : i.value > 1.5 * i.thresholds.pressure);
  return (
    // Four rows (header, value, scale, sources) on the parent grid's subgrid, so every row lines up across a row of cards.
    <article className={cn("row-span-4 grid min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-subgrid border bg-card p-4 sm:p-6", i.status === "pressure" ? "border-status-pressure" : "border-rule")}>
      <header className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-label-sm uppercase text-secondary-text">{copy.label}</h3>
          <InfoTip label={`About ${copy.label}`}>{copy.why}</InfoTip>
        </div>
        <StatusBadge status={i.status} />
      </header>

      {/* Fixed height so unreported and edge-case cards align with filled ones. */}
      <div className="flex min-h-[84px] flex-col justify-end gap-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5">
            <span className="whitespace-nowrap text-metric-lg-mobile sm:text-metric-lg">{i.display ?? "—"}{beyond && <span aria-label=" beyond the scale"> ›</span>}</span>
            {prev?.display && i.value !== null && prev.value !== null && (
              <span className="text-body-sm text-secondary-text">
                from {prev.display} in {quarterShort(prev.period).split(" ")[0]} ({change(i.id, i.value, prev.value)})
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-body-sm text-secondary-text">
            {i.id === "margin_compression" ? "vs 3-yr mean" : shortPeriod(i.period)}
            <InfoTip label="Full period">{i.period}</InfoTip>
          </span>
        </div>
        {i.note && <p className="text-body-sm text-secondary-text">{i.note}</p>}
      </div>

      <ThresholdTrack indicator={i} />

      <Collapsible defaultOpen={openSources} className="self-start border-t border-rule pt-4">
        <CollapsibleTrigger className="group flex h-6 w-full items-center justify-between gap-2 text-left text-label-md text-accent-solid hover:text-accent-hover">
          <span className="min-w-0 truncate">
            Formula and source facts{firstTag && <span className="font-mono text-mono-sm font-normal text-secondary-text"> · {firstTag}</span>}
          </span>
          <ChevronDown aria-hidden className="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        {/* forceMount keeps the content in the static HTML while closed. */}
        <CollapsibleContent forceMount className="flex flex-col gap-3 pt-3 data-[state=closed]:hidden">
          <p className="text-body-sm">{i.formula}</p>
          <dl className="flex flex-col gap-2 border border-rule bg-surface p-3">
            {i.inputs.map((x) => (
              <div key={x.label} className="flex flex-col gap-0.5">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-body-sm">{x.label}</dt>
                  <dd className="shrink-0 font-mono text-mono-sm">{full(x.value)}</dd>
                </div>
                <dd className="break-all font-mono text-mono-sm text-secondary-text">{x.tag ?? "not reported"} · {x.period}</dd>
              </div>
            ))}
          </dl>
          <p className="text-body-sm text-secondary-text">{copy.why}</p>
          <p className="text-body-sm text-secondary-text">{copy.threshold}</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a href={filing.url} className="text-body-sm text-accent-solid underline underline-offset-4 hover:text-accent-hover">
              Open SEC filing <span className="font-mono text-mono-sm">{filing.accessionNumber}</span>
            </a>
            <CopyButton text={citation(company, i, filing)} />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </article>
  );
}
