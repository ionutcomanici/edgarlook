import type { Indicator } from "@/lib/contract";
import { unit } from "@/lib/ui/format";
import { cn } from "@/lib/utils";

const FILL = { ok: "bg-status-ok", watch: "bg-status-watch", pressure: "bg-status-pressure", unreported: "bg-status-unreported" };

/** The only hand-drawn element. Ratios: 0 to 1.5 × pressure, tick at watch. Margin: −7.5 to +7.5 pp, zero centred, tick at watch. */
export function ThresholdTrack({ indicator: i }: { indicator: Indicator }) {
  if (i.value === null) {
    return <p className="flex h-12 items-center text-body-sm text-secondary-text">No scale is drawn without a value</p>;
  }
  const margin = i.id === "margin_compression";
  const [min, max] = margin ? [-7.5, 7.5] : [0, 1.5 * i.thresholds.pressure];
  const pos = (v: number) => Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100));
  const zero = pos(0), at = pos(i.value), tick = pos(i.thresholds.watch);
  return (
    <div className="flex h-12 flex-col justify-center gap-2" aria-hidden>
      <div className="relative h-2 bg-track">
        <div className={cn("absolute inset-y-0", FILL[i.status])} style={{ left: `${Math.min(zero, at)}%`, width: `${Math.abs(at - zero)}%` }} />
        <div className="absolute -inset-y-1 w-0.5 bg-foreground" style={{ left: `calc(${tick}% - 1px)` }} />
      </div>
      <div className="relative h-5 font-mono text-mono-sm text-secondary-text">
        <span className="absolute left-0">{unit(i.id, min)}</span>
        <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${tick}%` }}>watch {unit(i.id, i.thresholds.watch)}</span>
        <span className="absolute right-0">{unit(i.id, max)}</span>
      </div>
    </div>
  );
}
