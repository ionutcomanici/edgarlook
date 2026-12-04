import type { MaturityWall, Snapshot } from "@/lib/contract";
import { money, quarterShort } from "@/lib/ui/format";

// Hand-drawn SVG charts. Numbers are text; colours always paired with a legend; no value is drawn that is not in the data.
// Colours come from tailwind.config.ts tokens through literal class names.
const FILL = { debt: "fill-secondary-text", cash: "fill-accent-solid", maturities: "fill-status-watch", label: "fill-secondary-text", shade: "fill-surface" };
const STROKE = { grid: "stroke-accent-tint", axis: "stroke-foreground", cash: "stroke-accent-solid" };
const SWATCH = { debt: "bg-secondary-text", cash: "bg-accent-solid", maturities: "bg-status-watch" };
const W = 460, H = 185, BASE = 144, TOP = 24, LEFT = 40;

function Frame({ title, kicker, children, legend, aside }: { title: string; kicker: string; children: React.ReactNode; legend: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <article className="flex flex-col gap-5 border border-rule bg-card p-4 sm:p-6">
      <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
        <div className="flex flex-col gap-1">
          <span className="text-label-sm uppercase text-secondary-text">{kicker}</span>
          <h3 className="text-title-md">{title}</h3>
        </div>
        {aside}
      </div>
      {/* Below ~460 px the chart keeps its natural width and scrolls inside the card, so axis text stays readable. */}
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">{children}</div>
      <div className="flex flex-wrap items-center gap-4 border-t border-rule pt-3.5 text-body-sm text-secondary-text">{legend}</div>
    </article>
  );
}

const Key = ({ swatch, label }: { swatch: string; label: string }) => (
  <span className="inline-flex items-center gap-1.5"><span aria-hidden className={`inline-block size-2.5 ${swatch}`} />{label}</span>
);

const fmtB = (v: number) => (v / 1e9).toFixed(2);

/** Debt, debt due within 12 months and cash per filing, oldest to newest; the latest filing is shaded. */
export function LiquidityChart({ history }: { history: Snapshot[] }) {
  const rows = [...history].reverse();
  const vals = rows.flatMap((r) => [r.denominators.debt, r.denominators.cash, r.denominators.currentDebt]).filter((v): v is number => v !== null);
  if (!vals.length) return null;
  const max = Math.max(...vals) * 1.1;
  const y = (v: number) => BASE - (v / max) * (BASE - TOP);
  const slot = (W - LEFT - 8) / rows.length, bw = Math.min(22, slot / 4);
  const summary = rows.map((r) => `${quarterShort(r.label)}: debt ${money(r.denominators.debt)}, cash ${money(r.denominators.cash)}, due within 12 months ${money(r.denominators.currentDebt)}`).join("; ");
  return (
    <Frame kicker="Balance sheet liquidity" title="Debt, debt due within 12 months and cash ($B)"
      legend={<><Key swatch={SWATCH.debt} label="Total debt" /><Key swatch={SWATCH.cash} label="Cash" /><Key swatch={SWATCH.maturities} label="Due within 12 months" /></>}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-48 w-full min-w-[440px] overflow-visible font-mono" role="img" aria-label={`Bar chart. ${summary}`}>
        {[max / 1.1, max / 2.2].map((v) => (
          <g key={v}><line x1={LEFT} x2={W - 8} y1={y(v)} y2={y(v)} className={STROKE.grid} strokeDasharray="2 3" /><text x={LEFT - 6} y={y(v) + 3} textAnchor="end" fontSize="10" className={FILL.label}>{fmtB(v)}</text></g>
        ))}
        <line x1={LEFT} x2={W - 8} y1={BASE} y2={BASE} className={STROKE.axis} />
        {rows.map((r, n) => {
          const x0 = LEFT + n * slot + (slot - bw * 3 - 6) / 2, last = n === rows.length - 1;
          const bars: [number | null, string][] = [[r.denominators.debt, FILL.debt], [r.denominators.cash, FILL.cash], [r.denominators.currentDebt, FILL.maturities]];
          return (
            <g key={r.filing.accessionNumber}>
              {last && <rect x={LEFT + n * slot + 2} y={TOP - 6} width={slot - 4} height={BASE - TOP + 6} className={FILL.shade} />}
              {bars.map(([v, c], k) => v === null ? null : (
                <g key={k}>
                  <rect x={x0 + k * (bw + 3)} y={y(v)} width={bw} height={BASE - y(v)} className={c} />
                  {slot > 70 && <text x={x0 + k * (bw + 3) + bw / 2} y={y(v) - 4} textAnchor="middle" fontSize="9.5" className={c}>{fmtB(v)}</text>}
                </g>
              ))}
              <text x={LEFT + n * slot + slot / 2} y={BASE + 18} textAnchor="middle" fontSize="10" className={FILL.label} fontWeight={last ? 600 : 400}>{quarterShort(r.label).replace(/ 20(\d\d)$/, " $1")}</text>
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}

/** Scheduled principal by year against cash. Unreported keeps the same height and names the missing tags. */
export function MaturityWallChart({ wall, cash }: { wall: MaturityWall; cash: number | null }) {
  if (wall.status === "unreported") {
    return (
      <Frame kicker="Maturity schedule" title="Debt maturity wall vs cash ($B)" legend={<span>{wall.period}</span>}>
        <div className="flex h-48 flex-col justify-center gap-2 text-body-sm text-secondary-text"><p>Not reported.</p><p className="break-words">{wall.note}</p></div>
      </Frame>
    );
  }
  const values = wall.buckets.map((b) => b.value ?? 0);
  const max = Math.max(...values, cash ?? 0) * 1.15;
  const y = (v: number) => BASE - (v / max) * (BASE - TOP);
  const slot = (W - LEFT - 8) / values.length, bw = Math.min(42, slot * 0.55);
  const peak = values.indexOf(Math.max(...values));
  const short = ["Next 12M", "Yr 2", "Yr 3", "Yr 4", "Yr 5", "Yr 5+"];
  return (
    <Frame kicker="Maturity schedule" title="Debt maturity wall vs cash ($B)"
      aside={<span className="shrink-0 bg-status-watch-tint px-2.5 py-1 font-mono text-mono-sm text-status-watch-on-tint">Peak: {short[peak]} ({money(values[peak])})</span>}
      legend={<><Key swatch={SWATCH.debt} label="Scheduled principal" /><Key swatch={SWATCH.maturities} label="Largest year" /><span className="ml-auto font-mono text-mono-sm text-foreground">Total {money(wall.total)} · {wall.period}</span></>}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-48 w-full min-w-[440px] overflow-visible font-mono" role="img"
        aria-label={`Bar chart, ${wall.period}. ${wall.buckets.map((b) => `${b.label}: ${money(b.value)}`).join("; ")}. Cash ${money(cash)}.`}>
        <line x1={LEFT} x2={W - 8} y1={BASE} y2={BASE} className={STROKE.axis} />
        {cash !== null && (
          <g><line x1={LEFT} x2={W - 8} y1={y(cash)} y2={y(cash)} className={STROKE.cash} strokeWidth="1.25" strokeDasharray="4 3" />
            <text x={W - 10} y={y(cash) - 6} textAnchor="end" fontSize="9.5" className={FILL.cash}>CASH {money(cash)}</text></g>
        )}
        {values.map((v, n) => {
          const x = LEFT + n * slot + (slot - bw) / 2, c = n === peak ? FILL.maturities : FILL.debt;
          return (
            <g key={n}>
              <rect x={x} y={y(v)} width={bw} height={BASE - y(v)} className={c} />
              <text x={x + bw / 2} y={y(v) - 5} textAnchor="middle" fontSize="10" className={c}>{fmtB(v)}</text>
              <text x={x + bw / 2} y={BASE + 18} textAnchor="middle" fontSize="10" className={FILL.label}>{short[n]}</text>
            </g>
          );
        })}
      </svg>
      {/* Native details: the source facts are in the static HTML while closed. */}
      <details className="mt-4 border-t border-rule pt-3">
        <summary className="cursor-pointer text-label-md text-accent-solid hover:text-accent-hover">Source facts</summary>
        <dl className="mt-3 flex flex-col gap-2 border border-rule bg-surface p-3">
          {wall.buckets.map((b) => (
            <div key={b.tag} className="flex flex-col gap-0.5">
              <div className="flex items-baseline justify-between gap-4"><dt className="text-body-sm">{b.label}</dt><dd className="shrink-0 font-mono text-mono-sm">{b.value?.toLocaleString("en-US") ?? "—"}</dd></div>
              <dd className="break-all font-mono text-mono-sm text-secondary-text">{b.tag}</dd>
            </div>
          ))}
        </dl>
        {wall.accn && <p className="mt-2 font-mono text-mono-sm text-secondary-text">{wall.period} · {wall.accn}</p>}
      </details>
    </Frame>
  );
}
