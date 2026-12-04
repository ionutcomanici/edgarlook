import type { Status } from "@/lib/contract";
import { STATUS_TEXT } from "@/content/indicators";
import { cn } from "@/lib/utils";

const STYLE: Record<Status, { box: string; square: string }> = {
  ok: { box: "bg-status-ok-tint text-status-ok-on-tint", square: "bg-status-ok" },
  watch: { box: "bg-status-watch-tint text-status-watch-on-tint", square: "bg-status-watch" },
  pressure: { box: "bg-status-pressure-tint text-status-pressure-on-tint", square: "bg-status-pressure" },
  unreported: { box: "bg-status-unreported-tint text-status-unreported-on-tint", square: "bg-status-unreported" },
};

/** Status square, always with its text. */
export function StatusSquare({ status, className }: { status: Status; className?: string }) {
  return <span aria-hidden className={cn("inline-block size-1.5 shrink-0", STYLE[status].square, className)} />;
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1 text-label-sm", STYLE[status].box)}>
      <StatusSquare status={status} />
      {STATUS_TEXT[status]}
    </span>
  );
}

export const STATUS_TEXT_COLOR: Record<Status, string> = {
  ok: "text-status-ok", watch: "text-status-watch", pressure: "text-status-pressure", unreported: "text-status-unreported",
};
