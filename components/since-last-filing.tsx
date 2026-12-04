import type { Company, Status } from "@/lib/contract";
import { INDICATOR_COPY } from "@/content/indicators";
import { longDate } from "@/lib/ui/format";
import { cn } from "@/lib/utils";

// Words for a state in "watch to pressure". Descriptive only: never "worsened", "improved", "better" or "worse".
const STATE: Record<Status, string> = { ok: "below threshold", watch: "watch", pressure: "pressure", unreported: "not reported" };

/**
 * What changed since the previous filing. Server component: rendered into the static HTML.
 * Reads only fields already in the contract: each indicator's `previous`, and `history[1]` for the previous
 * filing's form, date and states. Renders nothing when no indicator has a previous value.
 */
export function SinceLastFiling({ company: c }: { company: Company }) {
  if (c.indicators.every((i) => i.previous === null)) return null;
  const before = c.history[1] ?? null;
  const rows = c.indicators.map((i, n) => {
    const was = before?.indicators[n]?.status ?? null;
    return { i, was, changed: was !== null && was !== i.status };
  });
  const anyChange = rows.some((r) => r.changed);

  return (
    <section aria-labelledby="since" className="flex flex-col gap-3 border border-rule bg-card p-4 sm:p-5">
      <h2 id="since" className="text-title-md">
        {before ? `Since Form ${before.filing.type} filed ${longDate(before.filing.filedOn)}` : "Since the previous filing"}
      </h2>
      {!anyChange && <p className="text-body-sm text-secondary-text">No indicator changed state since the previous filing.</p>}
      <dl className="flex flex-col divide-y divide-rule border-t border-rule">
        {rows.map(({ i, was, changed }) => (
          <div
            key={i.id}
            className={cn(
              "grid grid-cols-1 gap-x-6 gap-y-0.5 py-2.5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-baseline",
              !changed && "text-secondary-text",
            )}
          >
            <dt className="text-body-sm">{INDICATOR_COPY[i.id].label}</dt>
            <dd className="font-mono text-mono-md">
              {i.previous?.display ?? "—"} <span aria-hidden>→</span><span className="sr-only">to</span> {i.display ?? "—"}
            </dd>
            <dd className="text-body-sm">
              {changed && was ? <span className="text-label-md text-foreground">{STATE[was]} to {STATE[i.status]}</span> : <span>{STATE[i.status]}, unchanged</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
