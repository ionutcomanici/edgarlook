"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

export interface SearchEntry { ticker: string; name: string }

/**
 * Search over covered companies by name or ticker. Only names and tickers reach the client, never figures.
 * Enter on a query with no match opens /<query>, which renders the not-covered page.
 */
export function CompanySearch({ entries }: { entries: SearchEntry[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const matches = query ? entries.filter((e) => e.ticker.includes(query) || e.name.toLowerCase().includes(query)) : entries;
  const miss = query.length > 0 && matches.length === 0 && /^[a-z.\-]{1,10}$/.test(query);

  return (
    // Icon on the right: the input wrapper's row is reversed, and the icon's left margin replaces its right one.
    <Command shouldFilter={false} label="Search companies" className="border border-input bg-card text-left [&_[cmdk-input-wrapper]]:flex-row-reverse [&_[cmdk-input-wrapper]_svg]:ml-2 [&_[cmdk-input-wrapper]_svg]:mr-0">
      <CommandInput
        value={q}
        onValueChange={setQ}
        placeholder="Company name or ticker"
        className="h-14 text-body-lg"
        onKeyDown={(e) => { if (e.key === "Enter" && miss) router.push(`/${encodeURIComponent(query)}`); }}
      />
      <CommandList className={query ? undefined : "hidden"}>
        <CommandEmpty className="px-4 py-3 text-body-sm text-secondary-text">
          {miss ? <>{query.toUpperCase()} is not covered yet. Enter opens its coverage request page.</> : "No covered company matches."}
        </CommandEmpty>
        {matches.length > 0 && (
          <CommandGroup heading="Covered companies">
            {matches.map((e) => (
              <CommandItem key={e.ticker} value={e.ticker} onSelect={() => router.push(`/${e.ticker}`)} className="flex justify-between gap-4 py-3">
                <span>{e.name}</span>
                <span className="font-mono text-mono-sm uppercase text-secondary-text">{e.ticker}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  );
}
