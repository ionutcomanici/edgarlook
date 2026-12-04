import { Header, SiteFooter, SkipLink } from "@/components/site-shell";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
