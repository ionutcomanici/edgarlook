import type { Config } from "tailwindcss";

// Design tokens live only here. Source: ledgerline_company_dossier_unified.html (light theme only; no dark mode).
const c = {
  background: "#FBF9F6",     // page
  card: "#FFFFFF",           // surface-container-lowest: cards, figure strip
  surface: "#F5F3F0",        // surface-container-low: insets, segmented control, alternate sections
  track: "#EFEEEB",          // surface-container: threshold track, hover fill
  surfaceHigh: "#EAE8E5",    // surface-container-high
  rule: "#BFC9C3",           // outline-variant: every 1 px structural rule
  outline: "#6F7974",        // outline: stronger rule, focus on neutral controls
  text: "#1B1C1A",           // on-surface
  secondary: "#3F4945",      // on-surface-variant: secondary text, never lighter
  accent: "#004535",         // primary
  accentHover: "#115E4B",    // primary-container
  accentTint: "#DBE5DF",     // surface-variant: ok badge fill
};

const status = {
  ok: "#004535", "ok-tint": "#DBE5DF", "ok-on-tint": "#004535",
  watch: "#9B4500", "watch-tint": "#FFDBCA", "watch-on-tint": "#532200",
  pressure: "#BA1A1A", "pressure-tint": "#FFDAD6", "pressure-on-tint": "#93000A",
  unreported: "#3F4945", "unreported-tint": "#EFEEEB", "unreported-on-tint": "#3F4945",
};

// Type scale: [size, { lineHeight, letterSpacing, fontWeight }]. "-mobile" variants apply below the sm breakpoint.
const type = {
  "display-lg": ["40px", { lineHeight: "48px", letterSpacing: "-1.2px", fontWeight: "700" }],
  "display-lg-mobile": ["28px", { lineHeight: "36px", letterSpacing: "-0.8px", fontWeight: "700" }],
  "headline-lg": ["24px", { lineHeight: "32px", letterSpacing: "-0.2px", fontWeight: "700" }],
  "headline-md": ["18px", { lineHeight: "26px", letterSpacing: "-0.1px", fontWeight: "700" }],
  "metric-lg": ["36px", { lineHeight: "42px", letterSpacing: "-0.5px", fontWeight: "700" }],
  "metric-lg-mobile": ["28px", { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "700" }],
  "title-md": ["15px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "600" }],
  "body-lg": ["16px", { lineHeight: "26px", letterSpacing: "0px", fontWeight: "400" }],
  "body-md": ["14px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "400" }],
  "body-sm": ["13px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" }],
  "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0.1px", fontWeight: "600" }],
  "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.4px", fontWeight: "600" }],
  "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.6px", fontWeight: "600" }],
  "mono-md": ["13px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "500" }],
  "mono-sm": ["12px", { lineHeight: "18px", letterSpacing: "0px", fontWeight: "400" }],
} as const;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: c.background,
        foreground: c.text,
        surface: { DEFAULT: c.surface, high: c.surfaceHigh },
        track: c.track,
        fill: c.track, // grey hover fill
        rule: c.rule,
        "rule-strong": c.outline,
        secondary: { DEFAULT: c.surface, foreground: c.text, text: c.secondary }, // text-secondary-text = secondary text
        accent: { DEFAULT: c.accentTint, foreground: c.accent, solid: c.accent, hover: c.accentHover, tint: c.accentTint },
        status,
        // Names the shadcn/ui primitives use, mapped onto the tokens above.
        border: c.rule,
        input: c.outline, // control borders need 3:1 against white (WCAG 1.4.11)
        ring: c.accent,
        card: { DEFAULT: c.card, foreground: c.text },
        popover: { DEFAULT: c.card, foreground: c.text },
        primary: { DEFAULT: c.accent, foreground: c.card },
        muted: { DEFAULT: c.surface, foreground: c.secondary },
        destructive: { DEFAULT: status.pressure, foreground: c.card },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],     // Merriweather Sans: body, titles, labels, metrics
        display: ["var(--font-display)", "ui-serif", "Georgia", "serif"],           // Libre Baskerville 700: display and section headlines
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],                    // Red Hat Mono: figures, tags, accession numbers, citations
      },
      fontSize: type as unknown as NonNullable<Config["theme"]>["fontSize"],
      spacing: {
        "gutter-xs": "4px", "gutter-sm": "8px", "gutter-md": "16px", "gutter-lg": "24px", "gutter-xl": "32px",
        section: "56px",
        "page-margin": "32px",
        "page-margin-mobile": "16px",
      },
      maxWidth: { page: "1160px" },
      transitionDuration: { "state-change": "100ms" },
      transitionTimingFunction: { "state-change": "ease-out" },
    },
    // Square corners everywhere, buttons included.
    borderRadius: { none: "0", sm: "0", DEFAULT: "0", md: "0", lg: "0", xl: "0", "2xl": "0", full: "9999px", button: "0" },
    // No shadows.
    boxShadow: { none: "none", sm: "none", DEFAULT: "none", md: "none", lg: "none", xl: "none" },
  },
};
export default config;
