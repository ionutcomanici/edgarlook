// Six rules the product keeps, each with the place it can be checked.
export const PRINCIPLES: { title: string; text: string; check: [string, string] }[] = [
  { title: "No composite score", text: "Four indicators stay four separate figures. Nothing is blended into a single grade, rating or rank, because a blend hides which figure moved and why.", check: ["Methodology", "/methodology"] },
  { title: "No advice", text: "No sentence on the site or in its emails tells anyone what to do with a company, a security or their money. Sentences describe what a figure measures and where it comes from.", check: ["Terms of use", "/terms"] },
  { title: "Public source only", text: "Every figure comes from a company's own filing in SEC EDGAR. No market prices, no licensed data, no estimates. Every value links to the filing it comes from.", check: ["Tag mapping", "/methodology/tags"] },
  { title: "No tracking", text: "No cookies, no analytics scripts, no advertising trackers, so there is no consent banner. Visits are counted in aggregate from server logs.", check: ["Privacy", "/privacy"] },
  { title: "Deletion in one link", text: "Every email carries a link that deletes the address and every record of it. The same deletion is available from the site without an email.", check: ["Delete my data", "/forget"] },
  { title: "Thresholds explained", text: "Every threshold is a convention of this site and says so, with one sentence on why it sits where it does. A change to any threshold changes the definition version.", check: ["Release notes", "/release-notes"] },
];
