"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { CompanySearch, type SearchEntry } from "@/components/company-search";
import { ProductsGrid } from "@/components/products-menu";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

function Mark() {
  return <span aria-hidden className="inline-flex size-4 items-center justify-center bg-accent-solid"><span className="size-1.5 bg-white" /></span>;
}

/**
 * One row, 64 px: wordmark, Products (opens the menu panel), Methodology, Open source; on the right Search and
 * "Create a free alert". Navigation is pages, never anchors. On narrow screens Methodology and Open source move into the panel.
 */
export function SiteHeader({ siteName, entries }: { siteName: string; entries: SearchEntry[] }) {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const path = usePathname();
  useEffect(() => { setOpen(false); setSearchOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);

  const link = (href: string) => cn("text-label-lg hover:text-accent-solid", path?.startsWith(href) ? "text-accent-solid" : "text-secondary-text");

  return (
    <header className="relative z-40 border-b border-rule bg-background">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-page-margin-mobile sm:px-page-margin">
        <div className="flex items-center gap-6 lg:gap-8">
          <Link href="/" className="inline-flex items-center gap-2.5"><Mark /><span className="font-display text-headline-md">{siteName}</span></Link>
          <nav aria-label="Primary" className="flex items-center gap-6">
            <button
              type="button"
              aria-expanded={open}
              aria-controls="products-panel"
              onClick={() => setOpen((o) => !o)}
              className={cn("inline-flex items-center gap-1 text-label-lg hover:text-accent-solid", open || path?.startsWith("/products") ? "text-accent-solid" : "text-secondary-text")}
            >
              Products<ChevronDown aria-hidden className={cn("size-4 transition-transform", open && "rotate-180")} />
            </button>
            <Link href="/methodology" className={cn(link("/methodology"), "max-md:hidden")}>Methodology</Link>
            <Link href="/open-source" className={cn(link("/open-source"), "max-md:hidden")}>Open source</Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
            <DialogTrigger className="inline-flex h-10 items-center gap-2 border border-input bg-background px-2.5 text-label-lg hover:bg-fill">
              <Search aria-hidden className="size-4" /><span className="max-sm:sr-only">Search</span>
            </DialogTrigger>
            <DialogContent className="top-24 translate-y-0 gap-3 p-4">
              <DialogTitle className="text-title-md">Search covered companies</DialogTitle>
              <DialogDescription className="text-body-sm text-secondary-text">By company name or ticker.</DialogDescription>
              <CompanySearch entries={entries} />
            </DialogContent>
          </Dialog>
          <Link href="/products/alerts#alert-form" className="inline-flex h-10 items-center bg-accent-solid px-2.5 text-label-lg text-white hover:bg-accent-hover max-sm:hidden">
            Create a free alert
          </Link>
        </div>
      </div>

      {open && (
        <div id="products-panel" className="absolute inset-x-0 top-full border-b border-rule bg-card">
          <div className="mx-auto flex max-w-page flex-col gap-6 px-page-margin-mobile py-6 sm:px-page-margin">
            <ProductsGrid onNavigate={() => setOpen(false)} />
            <div className="flex flex-wrap gap-6 border-t border-rule pt-4 md:hidden">
              <Link href="/methodology" className={link("/methodology")}>Methodology</Link>
              <Link href="/open-source" className={link("/open-source")}>Open source</Link>
              <Link href="/products/alerts#alert-form" className="text-label-lg text-accent-solid">Create a free alert</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
