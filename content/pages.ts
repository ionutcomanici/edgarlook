// Text of the terms, privacy and open source pages. Drafts written for phase one; the author rewrites them,
// and the terms and privacy text need a lawyer's review before launch. Sentences describe; none tells the reader what to do.
import { SITE_NAME } from "@/config/site";

export interface Section { heading: string; paragraphs: string[] }
export interface Page { title: string; intro: string; updated: string; sections: Section[] }

const UPDATED = "4 December 2026";

export const TERMS: Page = {
  title: "Terms of use",
  updated: UPDATED,
  intro: `${SITE_NAME} is a research tool. It computes financial indicators from documents that companies file with the United States Securities and Exchange Commission (SEC) and shows the source of every figure.`,
  sections: [
    {
      heading: "Not investment advice",
      paragraphs: [
        `Nothing on ${SITE_NAME}, in its emails or in its data is investment, financial, legal or tax advice, or a recommendation about any company, security or transaction.`,
        "Thresholds such as watch and pressure are conventions of this site, not accounting standards and not judgements about a company. An indicator above a threshold describes a ratio; it does not predict an outcome.",
      ],
    },
    {
      heading: "Source and accuracy",
      paragraphs: [
        "Figures come only from SEC EDGAR XBRL data as filed by each company. No figure is estimated, interpolated or taken from a related tag. A value that is not reported is shown as not reported, with the tags that were tried.",
        "Filings can contain errors and can be amended. The site is provided as is, without any warranty that a figure is complete, current or free of error. Each figure links to the filing it comes from.",
      ],
    },
    {
      heading: "Database right and permitted use",
      paragraphs: [
        `The selection, arrangement and computation of the indicators form a database protected by the European Union database right (Directive 96/9/EC) and by copyright where it applies.`,
        "Quoting individual figures with the citation the site provides, and linking to company pages, is permitted.",
        "Systematic extraction or re-use of all or a substantial part of the database, including by automated means, scraping or repeated requests, is not permitted without written agreement. Requests are rate-limited, and automated access that ignores robots.txt is logged.",
      ],
    },
    {
      heading: "Email",
      paragraphs: [
        "An address receives email only after it is confirmed through the link sent to it. Every email carries a link that deletes the address and every record of it.",
      ],
    },
    {
      heading: "Changes",
      paragraphs: ["These terms can change. The date at the top of this page shows the latest version."],
    },
  ],
};

export const PRIVACY: Page = {
  title: "Privacy",
  updated: UPDATED,
  intro: `${SITE_NAME} stores as little as it can: an email address only when someone enters one, and nothing about visitors who do not.`,
  sections: [
    {
      heading: "What is stored",
      paragraphs: [
        "For each request made through a form: the email address, the company ticker where there is one, the kind of request (filing alert, coverage request or API waitlist), the optional note on an API request, the time of the request and the time of confirmation.",
        "For each email sent: the address, the ticker, the kind of email, its delivery status and the time it was sent. This log shows that no email went to an address before confirmation.",
        "Nothing else. There are no accounts, no cookies, no analytics scripts and no advertising trackers, so there is no consent banner.",
      ],
    },
    {
      heading: "Network addresses",
      paragraphs: [
        "The hosting provider keeps standard access logs, including network addresses, for security and rate limiting. Page counts are measured in aggregate from these logs. Network addresses are not linked to email addresses.",
      ],
    },
    {
      heading: "Purpose and legal basis",
      paragraphs: [
        "An address is used only to send the confirmation and, once confirmed, the emails it was entered for. The legal basis is consent, given by confirming the address.",
      ],
    },
    {
      heading: "Deletion",
      paragraphs: [
        "Every email carries a deletion link. It removes the address from every request immediately and removes it from the email log, where only the anonymous delivery record remains. The Delete my data page sends the same link to any address entered. An unconfirmed address is never emailed again.",
      ],
    },
    {
      heading: "Processors",
      paragraphs: [
        "Vercel hosts the site. Neon stores the database. Resend delivers email. Each processes data only to provide its service.",
      ],
    },
  ],
};

export const KOFI_URL = "https://ko-fi.com/ionutcomanici";
export const REPO_URL = "https://github.com/ionutcomanici/edgarlook";

export const OPEN_SOURCE = {
  title: "Free and open source",
  intro: `${SITE_NAME} has no paid plan. Every company page, every figure and every filing alert is free, and the code that computes them is public.`,
  sections: [
    {
      heading: "The code is public",
      paragraphs: [
        "The extraction from SEC EDGAR, the formulas, the thresholds, the candidate tags and the site itself are in one public repository under the MIT licence. Anyone can read how a figure is built, run the same computation, or propose a correction.",
      ],
    },
    {
      heading: "Running costs",
      paragraphs: [
        "Hosting, the database and email delivery have running costs. Voluntary support on Ko-fi pays for them. Support changes nothing on the site: there is no paid tier, no account and no feature behind a payment.",
      ],
    },
    {
      heading: "Corrections",
      paragraphs: [
        "A wrong tag, a mismatched period or a figure that differs from the filing can be reported as an issue in the repository, with the filing link. Every change to a formula, threshold or tag list changes the definition version and appears in the release notes.",
      ],
    },
  ],
};
