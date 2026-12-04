// Tickers to process, lowercase. Starter list; the author edits it.
// A ticker stays here unpublished until Gate A verifies all its inputs.
export const COMPANIES: string[] = [
  "aapl", "msft", "ko", "pep", "cat", "de", "hd", "low", "mmm", "f", "intc", "dis",
  // Added 4 December 2026: large US filers under US GAAP, outside banks and insurers (their statements have no
  // operating cash flow or debt in the form these indicators read).
  "nvda", "googl", "amzn", "meta", "tsla", "orcl", "csco", "adbe", "crm", "ibm", "qcom", "txn", "amd", "avgo",
  "jnj", "pfe", "mrk", "abbv", "lly", "amgn", "gild", "bmy", "unh", "cvs", "tmo",
  "wmt", "cost", "tgt", "pg", "cl", "kmb", "mdlz", "gis", "mcd", "sbux", "nke",
  "xom", "cvx", "cop", "hon", "ge", "ups", "fdx", "lmt", "rtx", "ba", "unp", "emr",
];

// Companies with a public page. A human adds a ticker here after Gate A, once every input it uses is verified.
// Every other ticker in COMPANIES is computed but has no page.
// amgn, avgo, crm, csco, txn added 4 December 2026: every input on pairs verified on AAPL.
// amzn added 5 December 2026 after PaymentsToAcquireProductiveAssets was verified on its 10-Q.
export const PUBLISHED: string[] = ["aapl", "msft", "amgn", "avgo", "crm", "csco", "txn", "amzn"];

// Route segments a ticker may never take.
export const RESERVED = [
  "terms", "privacy", "methodology", "pricing", "api", "search", "sitemap.xml", "robots.txt", "llms.txt", "export-all", "specimen",
  "products", "companies", "release-notes", "principles", "citation", "coverage", "forget", "open-source",
];
