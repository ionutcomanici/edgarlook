import type { Snapshot } from "@/lib/contract";
import { StatusSquare, STATUS_TEXT_COLOR } from "@/components/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { quarterShort, shortDate } from "@/lib/ui/format";
import { STATUS_TEXT } from "@/content/indicators";
import { cn } from "@/lib/utils";

const COLS = ["Capex / OCF", "Debt / cash", "Maturities / liquidity", "Margin Δ"];

/** Filing history with the tag behind debt due within 12 months. Newest first; the latest row is marked. */
export function DataTable({ history }: { history: Snapshot[] }) {
  return (
    <div className="overflow-x-auto border border-rule bg-card">
      <Table className="min-w-[720px]">
        <TableHeader>
          <TableRow className="bg-surface hover:bg-surface">
            <TableHead className="text-label-sm uppercase text-secondary-text">Period</TableHead>
            <TableHead className="text-label-sm uppercase text-secondary-text">Filing</TableHead>
            {COLS.map((c) => <TableHead key={c} className="text-right text-label-sm uppercase text-secondary-text">{c}</TableHead>)}
            <TableHead className="text-label-sm uppercase text-secondary-text">Maturities tag</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {history.map((h, r) => (
            <TableRow key={h.filing.accessionNumber}>
              <TableCell className={cn("text-title-md", r === 0 && "text-accent-solid")}>{quarterShort(h.label)}{r === 0 && <span className="sr-only"> (latest)</span>}</TableCell>
              <TableCell className="text-body-sm text-secondary-text">{h.filing.type} · {shortDate(h.filing.filedOn)}</TableCell>
              {h.indicators.map((i) => (
                <TableCell key={i.id} className={cn("text-right font-mono text-mono-md", STATUS_TEXT_COLOR[i.status])}>
                  <span className="inline-flex items-center gap-1.5">
                    <StatusSquare status={i.status} />
                    {i.display ?? "—"}
                    <span className="sr-only">, {STATUS_TEXT[i.status]}</span>
                  </span>
                </TableCell>
              ))}
              <TableCell className="font-mono text-mono-sm">{h.indicators[2].inputs[0]?.tag ?? "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
