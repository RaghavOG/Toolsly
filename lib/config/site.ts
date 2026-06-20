/**
 * Central site configuration. Change `NEXT_PUBLIC_APP_URL` when your domain is final
 * (e.g. https://toolsly.dev) — canonical URLs, sitemap, OG tags, and JSON-LD all follow this.
 */
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? "Toolsly",
  tagline: "Local-first developer utilities",
  description:
    "Free online developer tools that run entirely in your browser. JSON formatter, Base64, JWT decoder, UUID generator, and 70+ more — private, fast, no uploads.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  icon: "/toolsly-icon.png",
  /** Next.js file-based OG image route — see app/opengraph-image.tsx */
  ogImage: "/opengraph-image",
  locale: "en_US",
  author: {
    name: "Raghav Singla",
    githubUsername: "RaghavOG",
  },
  links: {
    github: "https://github.com/RaghavOG/Toolsly",
    linkedin: "https://www.linkedin.com/in/singlaraghav",
    authorGithub: "https://github.com/RaghavOG",
  },
  /** Optional — set when you create social accounts */
  twitter: {
    handle: process.env.NEXT_PUBLIC_TWITTER_HANDLE,
    site: process.env.NEXT_PUBLIC_TWITTER_SITE,
  },
  /** Set after verifying in Google Search Console / Bing Webmaster Tools */
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    bing: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION,
    yandex: process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION,
  },
} as const;

export type SiteConfig = typeof siteConfig;

export function getVerificationMetadata() {
  const { google, bing, yandex } = siteConfig.verification;
  const verification: {
    google?: string;
    yandex?: string;
    other?: Record<string, string>;
  } = {};

  if (google) verification.google = google;
  if (yandex) verification.yandex = yandex;
  if (bing) verification.other = { "msvalidate.01": bing };

  return Object.keys(verification).length > 0 ? verification : undefined;
}
