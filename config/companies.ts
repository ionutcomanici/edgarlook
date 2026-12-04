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
  // Added 5 December 2026: further large US non-financial filers.
  "nflx", "intu", "now", "amat", "lrcx", "klac", "adi", "mu", "panw", "snps", "cdns", "anet", "ftnt", "adp", "payx",
  "wday", "adsk", "mchp", "nxpi", "on", "mpwr", "keys", "glw", "aph", "tel", "hpq", "hpe", "dell", "ntap", "stx", "wdc",
  "cmcsa", "chtr", "tmus", "vz", "t", "ea", "ttwo", "uber", "abnb", "bkng", "expe", "mar", "hlt", "rcl", "ccl",
  "dhr", "abt", "syk", "bsx", "mdt", "isrg", "ew", "zts", "regn", "vrtx", "biib", "mrna", "idxx", "a", "iqv", "rmd",
  "ci", "elv", "hum", "cnc", "hca", "mck", "cah", "cor",
  "lin", "apd", "shw", "ecl", "dd", "dow", "ppg", "nue", "fcx", "nem", "vmc", "mlm",
  "gd", "noc", "lhx", "tdg", "hwm", "etn", "ph", "itw", "cmi", "pcar", "rok", "ame", "dov", "xyl", "otis", "carr", "jci", "tt",
  "csx", "nsc", "odfl", "dal", "ual", "luv", "wm", "rsg", "ctas", "fast", "gww", "uri",
  "mo", "pm", "kdp", "mnst", "stz", "hsy", "kr", "syy", "adm", "kmi", "wmb", "oke", "eog", "slb", "hal", "psx", "mpc", "vlo", "oxy",
  "orly", "azo", "tjx", "ross", "lulu", "dg", "dltr", "ebay", "yum", "cmg", "dri", "gm", "el", "chd", "clx",
];

// Companies with a public page. A human adds a ticker here after Gate A, once every input it uses is verified.
// Every other ticker in COMPANIES is computed but has no page.
// amgn, avgo, crm, csco, txn added 4 December 2026: every input on pairs verified on AAPL.
// amzn added 5 December 2026 after PaymentsToAcquireProductiveAssets was verified on its 10-Q.
// 20 added 5 December 2026: every input on already-verified pairs (no new tag). Extreme debt/cash ratios
// (oke, stz, mlm, vmc) come from very small reported cash, checked in the verification report.
export const PUBLISHED: string[] = [
  "aapl", "msft", "amgn", "avgo", "crm", "csco", "txn", "amzn",
  "intu", "snps", "cdns", "wday", "mchp", "on", "expe", "ccl", "lin", "vmc", "mlm", "otis", "ctas", "fast", "gww", "mo", "stz", "kr", "oke", "chd",
  // 15 added 5 December 2026 after LongTermDebtNoncurrent + LongTermDebtCurrent was verified on META.
  "meta", "amd", "wmt", "cost", "amat", "adi", "ftnt", "abt", "vrtx", "idxx", "iqv", "cnc", "hwm", "carr", "kdp",
  // 13 added 5 December 2026 after Revenues was verified on NVDA.
  "nvda", "dis", "googl", "qcom", "lmt", "keys", "hpq", "hpe", "chtr", "bkng", "elv", "noc", "tdg",
];

// Route segments a ticker may never take.
export const RESERVED = [
  "terms", "privacy", "methodology", "pricing", "api", "search", "sitemap.xml", "robots.txt", "llms.txt", "export-all", "specimen",
  "products", "companies", "release-notes", "principles", "citation", "coverage", "forget", "open-source",
];
