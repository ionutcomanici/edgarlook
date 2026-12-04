import Link from "next/link";
import type { Company } from "@/lib/contract";
import { INDICATOR_COPY, STATUS_TEXT } from "@/content/indicators";
import { Breadcrumb } from "@/components/page-shell";
import { StatusLabel } from "@/components/products-menu";
import { StatusSquare } from "@/components/status-badge";
import { longDate } from "@/lib/ui/format";
import { cn } from "@/lib/utils";

/** Product page hero on the surface background: breadcrumb, label with status, h1, paragraph, two buttons; the product on the right. */
export function ProductHero({ name, status, icon, title, paragraph, primary, secondary, visual }: {
  name: string; status: string; icon: React.ReactNode; title: string; paragraph: string;
  primary: [string, string]; secondary: [string, string]; visual: React.ReactNode;
}) {
  return (
    <section className="border-b border-rule bg-surface">
      <div className="mx-auto grid max-w-page grid-cols-1 items-center gap-10 px-page-margin-mobile py-12 sm:px-page-margin lg:grid-cols-2 lg:py-16">
        <div className="flex flex-col gap-5">
          <Breadcrumb items={[["Home", "/"], ["Products", "/products"], [name]]} />
          <span className="flex flex-wrap items-center gap-3 text-label-lg text-accent-solid">{icon}{name}<StatusLabel status={status} /></span>
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg">{title}</h1>
          <p className="text-body-lg text-secondary-text">{paragraph}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={primary[1]} className="inline-flex h-12 items-center bg-accent-solid px-4 text-label-lg text-white hover:bg-accent-hover">{primary[0]}</Link>
            <Link href={secondary[1]} className="inline-flex h-12 items-center border border-input bg-card px-4 text-label-lg hover:bg-fill">{secondary[0]}</Link>
          </div>
        </div>
        <div className="min-w-0 border border-rule bg-card p-4 sm:p-6">{visual}</div>
      </div>
    </section>
  );
}

/** Band below the hero; alternate `surface` to switch background. */
export function Band({ label, title, surface, children, id }: { label: string; title: string; surface?: boolean; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-20 border-b border-rule", surface && "bg-surface")}>
      <div className="mx-auto flex max-w-page flex-col gap-6 px-page-margin-mobile py-12 sm:px-page-margin">
        <span className="font-mono text-mono-sm uppercase text-accent-solid">{label}</span>
        <h2 className="font-display text-headline-lg">{title}</h2>
        {children}
      </div>
    </section>
  );
}

/** Bordered white card with "01"-style numbering in small accent monospace. */
export function NumberedCard({ n, title, children }: { n?: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border border-rule bg-card p-5">
      {n !== undefined && <span className="font-mono text-mono-sm text-accent-solid">{String(n).padStart(2, "0")}</span>}
      <h3 className="text-title-md">{title}</h3>
      <div className="text-body-md text-secondary-text">{children}</div>
    </div>
  );
}

/**
 * The alert email as it would look for a real company's latest filing: subject, then every indicator with its
 * previous and new value and any change of state. Built only from the company's data.
 */
export function AlertPreview({ company: c }: { company: Company }) {
  const before = c.history[1] ?? null;
  const changes = c.indicators.filter((i, n) => before && before.indicators[n].status !== i.status).length;
  const subject = `${c.ticker.toUpperCase()} filed Form ${c.filing.type}: ${changes ? `${changes} indicator${changes > 1 ? "s" : ""} changed state` : "no state changes"}`;
  return (
    <figure className="flex flex-col gap-0" aria-label={`Example alert email for ${c.name}`}>
      <div className="flex flex-col gap-1 border-b border-rule pb-3">
        <span className="text-label-sm uppercase text-secondary-text">Example, from real data</span>
        <span className="text-title-md">{subject}</span>
        <span className="text-body-sm text-secondary-text">Form {c.filing.type} filed {longDate(c.filing.filedOn)}</span>
      </div>
      <dl className="flex flex-col divide-y divide-rule">
        {c.indicators.map((i, n) => {
          const was = before?.indicators[n];
          const changed = was && was.status !== i.status;
          return (
            <div key={i.id} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between">
              <dt className="text-body-sm">{INDICATOR_COPY[i.id].label}</dt>
              <dd className="flex items-center gap-2 font-mono text-mono-sm">
                <StatusSquare status={i.status} />{i.previous?.display ?? "—"} → {i.display ?? "—"}
                <span className={cn("font-sans text-body-sm", changed ? "text-foreground" : "text-secondary-text")}>{changed && was ? `${STATUS_TEXT[was.status]} to ${STATUS_TEXT[i.status].toLowerCase()}` : "unchanged"}</span>
              </dd>
            </div>
          );
        })}
      </dl>
      <figcaption className="border-t border-rule pt-3 text-body-sm text-secondary-text">Then the filing link, the company page and a deletion link.</figcaption>
    </figure>
  );
}
