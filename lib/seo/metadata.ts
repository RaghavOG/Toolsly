import type { Metadata } from "next";
import { siteConfig, getVerificationMetadata } from "@/lib/config/site";
import type { ToolDefinition } from "@/features/tools/types";
import { getToolSeo } from "@/features/tools/registry/seo";
import { absoluteUrl, canonicalUrl } from "@/lib/seo/urls";

type PageMetadataInput = {
  title?: string;
  description?: string;
  path?: string;
  keywords?: string[];
  noIndex?: boolean;
  ogImage?: string;
};

const defaultKeywords = [
  "toolsly",
  "toolsly.raghavsingla.tech",
  "developer tools",
  "online dev tools",
  "free developer tools",
  "browser utilities",
  "local-first tools",
  "privacy-first tools",
  "json formatter online",
  "jwt decoder online",
  "base64 encode decode",
];

function buildTwitterMetadata(title: string, description: string, ogImage: string) {
  const twitter: Metadata["twitter"] = {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage],
  };

  if (siteConfig.twitter.site) twitter.site = siteConfig.twitter.site;
  if (siteConfig.twitter.handle) twitter.creator = siteConfig.twitter.handle;

  return twitter;
}

function buildOpenGraphMetadata(
  title: string,
  description: string,
  path: string,
  ogImage: string,
): Metadata["openGraph"] {
  return {
    type: "website",
    locale: siteConfig.locale,
    url: canonicalUrl(path),
    title,
    description,
    siteName: siteConfig.name,
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — ${siteConfig.tagline}`,
      },
    ],
  };
}

export function createPageMetadata({
  title,
  description = siteConfig.description,
  path = "/",
  keywords = [],
  noIndex = false,
  ogImage = siteConfig.ogImage,
}: PageMetadataInput = {}): Metadata {
  const pageTitle = title ? `${title} | ${siteConfig.name}` : `${siteConfig.name} — ${siteConfig.tagline}`;
  const mergedKeywords = [...new Set([...keywords, ...defaultKeywords])];
  const canonical = canonicalUrl(path);

  return {
    metadataBase: new URL(siteConfig.url),
    title: pageTitle,
    description,
    keywords: mergedKeywords,
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.author.name, url: siteConfig.links.authorGithub }],
    creator: siteConfig.author.name,
    publisher: siteConfig.name,
    category: "technology",
    referrer: "origin-when-cross-origin",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    alternates: {
      canonical,
      languages: {
        "en-US": canonical,
        "x-default": canonical,
      },
    },
    verification: getVerificationMetadata(),
    icons: {
      icon: [{ url: siteConfig.icon, type: "image/png" }],
      apple: [{ url: siteConfig.icon, type: "image/png" }],
      shortcut: siteConfig.icon,
    },
    openGraph: buildOpenGraphMetadata(pageTitle, description, path, ogImage),
    twitter: buildTwitterMetadata(pageTitle, description, ogImage),
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    other: {
      "application-name": siteConfig.name,
    },
  };
}

export function createToolMetadata(tool: ToolDefinition): Metadata {
  const seo = getToolSeo(tool.slug);
  const title = seo.metaTitle;
  const description = seo.metaDescription;
  const keywords = [
    seo.primaryKeyword,
    ...seo.secondaryKeywords,
    ...tool.keywords,
    ...tool.tags,
    "toolsly",
    "toolsly.raghavsingla.tech",
    "online tool",
    "free browser tool",
  ];
  const path = `/tools/${tool.slug}`;
  const pageTitle = `${title} | ${siteConfig.name}`;
  const ogImage = `/tools/${tool.slug}/opengraph-image`;
  const canonical = canonicalUrl(path);

  return {
    metadataBase: new URL(siteConfig.url),
    title: pageTitle,
    description,
    keywords: [...new Set(keywords)],
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.author.name, url: siteConfig.links.authorGithub }],
    creator: siteConfig.author.name,
    publisher: siteConfig.name,
    category: "technology",
    alternates: {
      canonical,
      languages: {
        "en-US": canonical,
        "x-default": canonical,
      },
    },
    verification: getVerificationMetadata(),
    icons: {
      icon: [{ url: siteConfig.icon, type: "image/png" }],
      apple: [{ url: siteConfig.icon, type: "image/png" }],
    },
    openGraph: {
      ...buildOpenGraphMetadata(title, description, path, ogImage),
      type: "article",
    },
    twitter: buildTwitterMetadata(title, description, ogImage),
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

export function createCategoryMetadata(
  categoryName: string,
  categoryDescription: string,
  categoryId: string,
  toolCount: number,
): Metadata {
  const title = `${categoryName} Tools Online (Free & Private)`;
  const description = `${toolCount} free ${categoryName.toLowerCase()} tools on toolsly.raghavsingla.tech — ${categoryDescription} All run locally in your browser. No uploads, no sign-up.`;
  const path = `/tools/category/${categoryId}`;
  const keywords = [
    `${categoryName.toLowerCase()} tools online`,
    `free ${categoryName.toLowerCase()} utilities`,
    "toolsly",
    "browser tools",
    "local-first",
  ];

  return createPageMetadata({ title, description, path, keywords });
}

/** Useful for pages that should never be indexed. */
export function createNoIndexMetadata(title: string, description: string): Metadata {
  return createPageMetadata({ title, description, noIndex: true });
}

export { absoluteUrl, canonicalUrl };
