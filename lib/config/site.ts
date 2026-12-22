/**
 * Central site configuration. Production canonical domain is https://toolsly.raghavsingla.tech.
 * Override with NEXT_PUBLIC_APP_URL for local builds or another custom domain. A
 * *.vercel.app value is ignored, or search engines would index that address instead.
 */
export const PRODUCTION_SITE_URL = "https://toolsly.raghavsingla.tech";
export const PRODUCTION_DOMAIN = "toolsly.raghavsingla.tech";

function normalizeSiteUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

const VERCEL_ADDRESS = /^(?:https?:\/\/)?[^/]+\.vercel\.app(?:\/|$)/i;

export function resolveSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (fromEnv && !VERCEL_ADDRESS.test(fromEnv)) return normalizeSiteUrl(fromEnv);

  // Keep local SEO metadata on localhost during `next dev`
  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }

  return PRODUCTION_SITE_URL;
}

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? "Toolsly",
  tagline: "Local-first developer utilities",
  description:
    "Free online developer tools at toolsly.raghavsingla.tech — JSON formatter, Base64, JWT decoder, UUID generator, regex tester, and 70+ more. Everything runs in your browser. Private, fast, no uploads.",
  url: resolveSiteUrl(),
  domain: PRODUCTION_DOMAIN,
  productionUrl: PRODUCTION_SITE_URL,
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
    site: process.env.NEXT_PUBLIC_TWITTER_SITE ?? "@toolsly",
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
