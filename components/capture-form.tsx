"use client";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Kind = "alert" | "coverage_request" | "api_waitlist";

const MESSAGES: Record<string, string> = {
  sent: "A confirmation link was sent to this address. Nothing else is sent to it before it is confirmed.",
  invalid_email: "This address is not in a valid format.",
  invalid_ticker: "This ticker is not in a valid format.",
  not_covered: "This company is not covered yet. A coverage request is recorded from the coverage page.",
  note_too_long: "The note is longer than 500 characters.",
  rate_limited: "Too many requests from this address or network. Requests are accepted again within the hour.",
  error: "The request could not be recorded.",
};

/**
 * Inline email capture, never a modal. Posts to /api/capture; the only email sent is the confirmation.
 * `ticker` fixes the company; `askTicker` shows a ticker field instead; waitlists take no ticker. `askNote` adds the optional note.
 */
export function CaptureForm({ kind, ticker, askTicker, askNote, label, button, id: anchor }: {
  kind: Kind; ticker?: string; askTicker?: boolean; askNote?: boolean; label: string; button: string; id?: string;
}) {
  const [state, setState] = useState<"idle" | "sending" | string>("idle");
  const base = useId();
  return (
    <form
      id={anchor}
      className="flex scroll-mt-24 flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setState("sending");
        try {
          const res = await fetch("/api/capture", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: f.get("email"), ticker: askTicker ? f.get("ticker") : ticker, kind, note: f.get("note") ?? undefined }),
          });
          const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
          setState(body.ok ? "sent" : body.error && MESSAGES[body.error] ? body.error : "error");
        } catch { setState("error"); }
      }}
    >
      <p className="text-label-lg">{label}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        {askTicker && (
          <div className="flex flex-col gap-1 sm:w-36">
            <label htmlFor={`${base}-t`} className="text-label-md text-secondary-text">Ticker</label>
            <Input id={`${base}-t`} name="ticker" required maxLength={10} pattern="[A-Za-z.\-]{1,10}" autoCapitalize="characters" placeholder="AAPL" className="uppercase" />
          </div>
        )}
        <div className="flex flex-1 flex-col gap-1 sm:max-w-sm">
          <label htmlFor={`${base}-e`} className="text-label-md text-secondary-text">Email address</label>
          <Input id={`${base}-e`} name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
        </div>
        <Button type="submit" className="sm:self-end" disabled={state === "sending" || state === "sent"}>{button}</Button>
      </div>
      {askNote && (
        <div className="flex max-w-xl flex-col gap-1">
          <label htmlFor={`${base}-n`} className="text-label-md text-secondary-text">What it would be used for (optional, 500 characters at most)</label>
          <textarea id={`${base}-n`} name="note" maxLength={500} rows={3} className="border border-input bg-card px-3 py-2 text-body-md" />
        </div>
      )}
      <p aria-live="polite" className="min-h-5 text-body-sm text-secondary-text">{MESSAGES[state] ?? ""}</p>
    </form>
  );
}
