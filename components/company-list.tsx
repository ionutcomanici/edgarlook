"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { Input } from "@/components/ui/input";

export interface ListEntry { ticker: string; name: string; form: string; filed: string }

/** Covered companies by name, grouped by first letter, filtered as the reader types. Names and filings only, never figures. */
export function CompanyList({ entries }: { entries: ListEntry[] }) {
  const [q, setQ] = useState("");
  const id = useId();
  const query = q.trim().toLowerCase();
  const shown = entries.filter((e) => !query || e.ticker.includes(query) || e.name.toLowerCase().includes(query));
  const groups = new Map<string, ListEntry[]>();
  for (const e of shown) { const k = e.name[0].toUpperCase(); groups.set(k, [...(groups.get(k) ?? []), e]); }
  return (
    <div className="flex flex-col gap-6">
      <div className="flex max-w-md flex-col gap-1">
        <label htmlFor={id} className="text-label-md text-secondary-text">Filter by name or ticker</label>
        <Input id={id} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Apple, MSFT…" />
      </div>
      <p aria-live="polite" className="text-body-sm text-secondary-text">{shown.length} of {entries.length} companies</p>
      {[...groups].map(([letter, list]) => (
        <section key={letter} aria-labelledby={`l-${letter}`} className="flex flex-col gap-2">
          <h2 id={`l-${letter}`} className="border-b border-rule pb-1 font-display text-headline-md">{letter}</h2>
          <ul className="flex flex-col divide-y divide-rule">
            {list.map((e) => (
              <li key={e.ticker}>
                <Link href={`/${e.ticker}`} className="flex flex-col gap-1 py-3 hover:text-accent-solid sm:flex-row sm:items-baseline sm:justify-between">
                  <span className="text-title-md">{e.name} <span className="font-mono text-mono-sm uppercase text-accent-solid">{e.ticker}</span></span>
                  <span className="text-body-sm text-secondary-text">Form {e.form} · {e.filed}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
