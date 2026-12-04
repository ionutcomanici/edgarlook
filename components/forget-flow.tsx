"use client";
import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * With ?token= from an email: deletes and shows what was removed. Without a token: a form sends a deletion link
 * to the address entered. The answer is the same whether or not the address is known.
 */
export function ForgetFlow() {
  const [token, setToken] = useState<string | null>(null);
  const [result, setResult] = useState<{ captures: number; logRows: number } | "invalid" | "working" | null>(null);
  const [sent, setSent] = useState<"idle" | "sending" | "sent" | "invalid" | "error">("idle");
  const id = useId();

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("token");
    setToken(t);
    if (!t) return;
    setResult("working");
    fetch("/api/forget", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: t }) })
      .then((r) => r.json())
      .then((b: { ok?: boolean; removed?: { captures: number; logRows: number } }) => setResult(b.ok && b.removed ? b.removed : "invalid"))
      .catch(() => setResult("invalid"));
  }, []);

  if (token) {
    return (
      <div aria-live="polite" className="flex max-w-3xl flex-col gap-3 border border-rule bg-card p-5">
        {result === "working" && <p className="text-body-lg">Deleting…</p>}
        {result === "invalid" && <p className="text-body-lg">This deletion link is incomplete. A new link can be requested below the page title without it.</p>}
        {result && typeof result === "object" && (
          <>
            <h2 className="text-title-md">Address deleted</h2>
            <p className="text-body-lg">Removed: {result.captures} {result.captures === 1 ? "request" : "requests"}. The address was erased from {result.logRows} email log {result.logRows === 1 ? "entry" : "entries"}; only the anonymous delivery record remains. No further email is sent to it.</p>
          </>
        )}
      </div>
    );
  }

  return (
    <form
      className="flex max-w-3xl flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setSent("sending");
        try {
          const r = await fetch("/api/forget-request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: new FormData(e.currentTarget).get("email") }) });
          const b = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
          setSent(b.ok ? "sent" : b.error === "invalid_email" ? "invalid" : "error");
        } catch { setSent("error"); }
      }}
    >
      <label htmlFor={id} className="text-label-lg">Email address</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input id={id} name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="sm:max-w-sm" />
        <Button type="submit" disabled={sent === "sending" || sent === "sent"}>Send deletion link</Button>
      </div>
      <p aria-live="polite" className="min-h-5 text-body-sm text-secondary-text">
        {sent === "sent" && "If this address is on record, a deletion link was sent to it. The answer is the same either way."}
        {sent === "invalid" && "This address is not in a valid format."}
        {sent === "error" && "The request could not be recorded."}
      </p>
    </form>
  );
}
