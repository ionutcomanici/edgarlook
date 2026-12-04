import type { Metadata } from "next";
import { Libre_Baskerville, Merriweather_Sans, Red_Hat_Mono } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/config/site";

const sans = Merriweather_Sans({ subsets: ["latin"], weight: "variable", variable: "--font-sans", display: "swap" });
const display = Libre_Baskerville({ subsets: ["latin"], weight: "700", variable: "--font-display", display: "swap" });
const mono = Red_Hat_Mono({ subsets: ["latin"], weight: "variable", variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: "Four financial risk indicators per company, computed from Form 10-K and 10-Q filings in SEC EDGAR, with every source tag and value.",
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
