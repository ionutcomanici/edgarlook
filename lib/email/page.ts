import { SITE_NAME, SITE_URL } from "@/config/site";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Plain result page for the confirm link. Descriptive sentences only; colours are the site tokens. */
export function resultPage(title: string, body: string, status = 200, extra?: { href: string; label: string }) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} · ${SITE_NAME}</title>
<style>body{margin:0;background:#FBF9F6;color:#1B1C1A;font:16px/1.6 Georgia,serif}main{max-width:560px;margin:15vh auto;padding:0 16px}h1{font-size:28px;line-height:1.2}p{color:#3F4945}a{color:#004535}</style></head>
<body><main><h1>${esc(title)}</h1><p>${esc(body)}</p>${extra ? `<p><a href="${esc(extra.href)}">${esc(extra.label)}</a></p>` : ""}<p><a href="${SITE_URL}">${SITE_NAME}</a></p></main></body></html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } });
}
