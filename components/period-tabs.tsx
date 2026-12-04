"use client";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Segmented period switcher. Every panel is rendered on the server and stays in the static HTML;
 * the client only toggles which one is visible. Arrow keys move between tabs (WAI-ARIA tabs pattern).
 */
export function PeriodTabs({ labels, panels }: { labels: string[]; panels: React.ReactNode[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (to: number) => { const n = (to + labels.length) % labels.length; setActive(n); refs.current[n]?.focus(); };
  return (
    <div className="flex flex-col gap-6">
      {/* Equal columns that always fit the page width: 4 per row on phones, all in one row from 640 px. */}
      <div role="tablist" aria-label="Filing period" className="grid w-full grid-cols-4 gap-1 border border-rule bg-surface p-1 sm:grid-flow-col sm:auto-cols-fr sm:grid-cols-none">
        {labels.map((l, i) => (
          <button
            key={l}
            ref={(el) => { refs.current[i] = el; }}
            role="tab"
            id={`tab-${i}`}
            aria-selected={i === active}
            aria-controls={`panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") move(i + 1);
              else if (e.key === "ArrowLeft") move(i - 1);
              else if (e.key === "Home") move(0);
              else if (e.key === "End") move(labels.length - 1);
            }}
            className={cn("flex min-w-0 flex-col items-center justify-center px-1 py-1.5 leading-tight", i === active ? "bg-accent-solid text-white" : "text-secondary-text hover:bg-fill hover:text-foreground")}
          >
            {/* "Q4 2026 · 10-K" → period on the first line, form below in small monospace. */}
            <span className="whitespace-nowrap text-label-md">{l.split(" · ")[0]}</span>
            {l.includes(" · ") && <span className={cn("font-mono text-[11px]", i === active ? "text-white/80" : "text-secondary-text")}>{l.split(" · ")[1]}</span>}
          </button>
        ))}
      </div>
      {panels.map((p, i) => (
        <div key={i} role="tabpanel" id={`panel-${i}`} aria-labelledby={`tab-${i}`} hidden={i !== active}>
          {p}
        </div>
      ))}
    </div>
  );
}
