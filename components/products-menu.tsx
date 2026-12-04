import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Product catalogue shared by the header menu, /products and the footer. Status labels are honest:
// "Early access" means sign-ups are open and emails start in phase two; "Coming soon" means nothing is built.
export const PRODUCTS = [
  { name: "Risk Profiles", status: "Live", href: "/products/risk-profiles", sentence: "Four risk ratios for every covered company, each traced to its tag and filing. Free." },
  { name: "Filing Alerts", status: "Early access", href: "/products/alerts", sentence: "An email when a company files, with every ratio's previous and new value." },
  { name: "Data API and AI Connectors", status: "Coming soon", href: "/products/api", sentence: "The same traced data as JSON and inside AI assistants." },
] as const;

export const RESOURCES = [
  { name: "Methodology", detail: "Formulas, tags, thresholds", href: "/methodology" },
  { name: "Release notes", detail: "Current version", href: "/release-notes" },
  { name: "Honest by design", detail: "Rules the product keeps", href: "/principles" },
] as const;

export function StatusLabel({ status }: { status: string }) {
  const live = status === "Live";
  return (
    <span className={cn("inline-flex items-center gap-1.5 border px-2 py-0.5 text-label-sm", live ? "border-status-ok bg-status-ok-tint text-status-ok-on-tint" : "border-rule bg-surface text-secondary-text")}>
      <span aria-hidden className={cn("size-1.5", live ? "bg-status-ok" : "bg-secondary-text")} />{status}
    </span>
  );
}

// Thumbnails: 176 px high, drawn from tokens only, no images. Decorative; the card text carries the meaning.
const Bar = ({ w, c }: { w: string; c: string }) => <span className={cn("block h-1.5", c)} style={{ width: w }} />;

function BrowserThumb() {
  return (
    <div aria-hidden className="flex h-44 flex-col border border-rule bg-card">
      <div className="flex items-center gap-1.5 border-b border-rule bg-surface px-2 py-1.5">
        <span className="size-1.5 bg-rule" /><span className="size-1.5 bg-rule" /><span className="size-1.5 bg-rule" />
        <span className="ml-2 flex-1 border border-rule bg-card px-1.5 font-mono text-[9px] leading-4 text-secondary-text">edgarlook / aapl</span>
      </div>
      <div className="grid flex-1 grid-cols-4 gap-1.5 p-2">
        {([["6%", "w-[20%]", "bg-status-ok"], ["2.2×", "w-[60%]", "bg-status-watch"], ["27%", "w-[35%]", "bg-status-ok"], ["+1.9", "w-[55%]", "bg-status-ok"]] as const).map(([v, w, c]) => (
          <div key={v} className="flex flex-col justify-between border border-rule p-1.5">
            <span className="font-mono text-[11px] font-semibold">{v}</span>
            <span className="block h-1 bg-track"><span className={cn("block h-1", w, c)} /></span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-1 border-t border-rule px-2 py-1.5 font-mono text-[9px] text-secondary-text">
        <span className="flex justify-between"><span>LongTermDebt</span><span>78,114,000,000</span></span>
        <span className="flex justify-between"><span>CashAndCashEquivalents…</span><span>36,305,000,000</span></span>
      </div>
    </div>
  );
}

function InboxThumb() {
  return (
    <div aria-hidden className="flex h-44 flex-col border border-rule bg-card">
      <div className="border-b border-rule bg-surface px-2 py-1.5 text-[10px] font-semibold">AAPL filed Form 10-K: 0 indicators changed state</div>
      <div className="flex flex-1 flex-col justify-center gap-2 px-2">
        {[["Capex vs OCF", "7% → 6%"], ["Debt vs cash", "2.1× → 2.2×"], ["Maturities", "28% → 27%"], ["Margin", "+2.1 → +1.9 pp"]].map(([l, v]) => (
          <span key={l} className="flex justify-between border-b border-rule pb-1 text-[10px]"><span className="text-secondary-text">{l}</span><span className="font-mono">{v}</span></span>
        ))}
      </div>
    </div>
  );
}

function CodeThumb() {
  return (
    <div aria-hidden className="flex h-44 flex-col bg-foreground p-3 font-mono text-[10px] leading-4 text-background">
      <span className="text-accent-tint">{"{"}</span>
      <span>&nbsp;&nbsp;&quot;id&quot;: &quot;debt_cash&quot;,</span>
      <span>&nbsp;&nbsp;&quot;value&quot;: 2.15,</span>
      <span>&nbsp;&nbsp;&quot;status&quot;: &quot;watch&quot;,</span>
      <span>&nbsp;&nbsp;&quot;tag&quot;: &quot;LongTermDebt&quot;,</span>
      <span>&nbsp;&nbsp;&quot;accession&quot;: &quot;0000320193-26-…&quot;</span>
      <span className="text-accent-tint">{"}"}</span>
    </div>
  );
}

const THUMBS = [BrowserThumb, InboxThumb, CodeThumb];

/** Three product cards plus the Resources column. Used inside the header panel and on /products. */
export function ProductsGrid({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr_1fr_220px]">
      {PRODUCTS.map((p, i) => {
        const Thumb = THUMBS[i];
        return (
          <Link key={p.href} href={p.href} onClick={onNavigate} className="group flex flex-col gap-3 border border-rule bg-card p-3 hover:border-accent-solid">
            <Thumb />
            <span className="flex items-center justify-between gap-2">
              <span className="flex flex-wrap items-center gap-2"><span className="text-title-md">{p.name}</span><StatusLabel status={p.status} /></span>
              <ArrowRight aria-hidden className="size-4 shrink-0 text-accent-solid transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="text-body-sm text-secondary-text">{p.sentence}</span>
          </Link>
        );
      })}
      <nav aria-label="Resources" className="flex flex-col gap-3">
        <h2 className="text-label-sm uppercase text-secondary-text">Resources</h2>
        {RESOURCES.map((r) => (
          <Link key={r.href} href={r.href} onClick={onNavigate} className="flex flex-col border-b border-rule pb-3 hover:text-accent-solid">
            <span className="text-label-lg">{r.name}</span>
            <span className="text-body-sm text-secondary-text">{r.detail}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
