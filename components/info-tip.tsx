"use client";
import { Info } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

/**
 * ⓘ with a short explanation. Opens on hover, keyboard focus and tap; Escape or a tap outside closes it.
 * The same text is always present elsewhere in the static HTML (the card's collapsible), so nothing depends on it.
 */
export function InfoTip({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", close); };
  }, [open]);

  return (
    <span ref={ref} className="relative inline-flex items-center" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="-m-2 inline-flex p-2 text-secondary-text hover:text-accent-solid"
      >
        <Info aria-hidden className="size-4" />
      </button>
      {open && (
        <span role="tooltip" id={id} className="absolute left-0 top-full z-20 mt-1 w-64 max-w-[calc(100vw-32px)] bg-foreground p-3 text-body-sm normal-case tracking-normal text-background">
          {children}
        </span>
      )}
    </span>
  );
}
