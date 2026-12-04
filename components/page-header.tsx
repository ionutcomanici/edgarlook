import { ExternalLink } from "lucide-react";
import Link from "next/link";
import type { Company, Status } from "@/lib/contract";
import { CopyButton } from "@/components/copy-button";
import { StatusSquare, STATUS_TEXT_COLOR } from "@/components/status-badge";
import { filingCitation } from "@/lib/ui/citation";
import { longDate, money, quarterShort } from "@/lib/ui/format";
import { cn } from "@/lib/utils";

const SUMMARY: [Status, string][] = [["pressure", "pressure"], ["watch", "watch"], ["ok", "below"], ["unreported", "not reported"]];

/** Breadcrumb, company identity, filing, citation and status summary. */
export function PageHeader({ company: c, filing = c.filing, indicators = c.indicators }: { company: Company; filing?: Company["filing"]; indicators?: Company["indicators"] }) {
  const counts = SUMMARY.map(([s, word]) => [s, word, indicators.filter((i) => i.status === s).length] as const).filter(([, , n]) => n > 0);
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-body-sm text-secondary-text">
        <Link href="/" className="underline underline-offset-4 hover:text-accent-solid">Home</Link><span aria-hidden>›</span>
        <Link href="/companies" className="underline underline-offset-4 hover:text-accent-solid">Companies</Link><span aria-hidden>›</span>
        <span className="text-foreground">{c.name}</span><span aria-hidden>›</span>
        <span className="text-foreground">Form {filing.type}, {longDate(filing.filedOn)}</span>
      </nav>

      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg">{c.name}</h1>
            <span className="border border-rule bg-surface px-2.5 py-0.5 font-mono text-mono-md uppercase text-accent-solid">{c.ticker}</span>
          </div>
          <p className="text-body-md text-secondary-text">
            CIK <span className="font-mono">{c.cik}</span> · Form {filing.type} filed <time dateTime={filing.filedOn}>{longDate(filing.filedOn)}</time> · Period ended <time dateTime={filing.periodEnd}>{longDate(filing.periodEnd)}</time>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={filing.url} className="inline-flex h-12 items-center gap-2 border border-input bg-background px-2.5 text-base font-medium hover:bg-fill md:text-sm">
            <ExternalLink aria-hidden className="size-4" />Open SEC filing
          </a>
          <CopyButton text={filingCitation(c, filing)} variant="default" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-label-md">
        {counts.map(([s, word, n]) => (
          <span key={s} className={cn("inline-flex items-center gap-1.5", STATUS_TEXT_COLOR[s])}><StatusSquare status={s} className="size-2" />{n} {word}</span>
        ))}
        <span className="border-l border-rule pl-4 font-mono text-mono-sm font-normal text-secondary-text">{filing.accessionNumber}</span>
      </div>
    </div>
  );
}

/** Cash, debt, TTM operating cash flow and TTM revenue, each with the change from the filing before. */
export function FigureStrip({ now, prev, prevLabel }: { now: Company["denominators"]; prev: Company["denominators"] | null; prevLabel: string | null }) {
  const rows: [string, keyof Company["denominators"]][] = [["Cash and equivalents", "cash"], ["Total debt", "debt"], ["Operating cash flow (TTM)", "ocfTtm"], ["Revenue (TTM)", "revenueTtm"]];
  return (
    <dl className="grid grid-cols-2 divide-rule border border-rule bg-card max-lg:[&>*:nth-child(n+3)]:border-t max-lg:[&>*:nth-child(even)]:border-l lg:grid-cols-4 lg:divide-x">
      {rows.map(([label, k]) => {
        const v = now[k], p = prev?.[k] ?? null;
        const d = v !== null && p !== null ? v - p : null;
        return (
          <div key={k} className="flex flex-col gap-1 border-rule px-4 py-4 sm:px-5">
            <dt className="text-label-sm uppercase text-secondary-text">{label}</dt>
            <dd className="font-mono text-mono-md">{money(v)}</dd>
            <dd className="text-body-sm text-secondary-text">
              {d === null || !prevLabel ? "No earlier value" : `${d >= 0 ? "+" : ""}${money(d)} vs ${quarterShort(prevLabel).split(" ")[0]}${p ? ` (${d >= 0 ? "+" : "−"}${Math.abs((d / p) * 100).toFixed(1)}%)` : ""}`}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
