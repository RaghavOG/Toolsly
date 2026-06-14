import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";
import type { ToolDefinition } from "@/features/tools/types";
import { getToolSeo } from "@/features/tools/registry/seo";

type PageMetadataInput = {
  title?: string;
  description?: string;
  path?: string;
  keywords?: string[];
  noIndex?: boolean;
};

export function createPageMetadata({
  title,
  description = siteConfig.description,
  path = "",
  keywords = [],
  noIndex = false,
}: PageMetadataInput = {}): Metadata {
  const pageTitle = title ? `${title} | ${siteConfig.name}` : siteConfig.name;
  const url = `${siteConfig.url}${path}`;

  return {
    title: pageTitle,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    metadataBase: new URL(siteConfig.url),
    alternates: { canonical: url },
    icons: {
      icon: [{ url: siteConfig.icon, type: "image/png" }],
      apple: [{ url: siteConfig.icon, type: "image/png" }],
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      title: pageTitle,
      description,
      siteName: siteConfig.name,
      images: [{ url: siteConfig.ogImage, width: 512, height: 512, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: [siteConfig.ogImage],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true } },
  };
}

export function createToolMetadata(tool: ToolDefinition): Metadata {
  const seo = getToolSeo(tool.slug);
  const title = seo?.metaTitle ?? `${tool.name} Online (Free & Private)`;
  const description =
    seo?.metaDescription ??
    `${tool.description} Runs locally in your browser — free, fast, and private.`;
  const keywords = seo
    ? [seo.primaryKeyword, ...seo.secondaryKeywords, ...tool.keywords]
    : tool.keywords;
  const path = `/tools/${tool.slug}`;
  const url = `${siteConfig.url}${path}`;
  const pageTitle = `${title} | ${siteConfig.name}`;

  return {
    title: pageTitle,
    description,
    keywords,
    metadataBase: new URL(siteConfig.url),
    alternates: { canonical: url },
    icons: {
      icon: [{ url: siteConfig.icon, type: "image/png" }],
      apple: [{ url: siteConfig.icon, type: "image/png" }],
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      title,
      description,
      siteName: siteConfig.name,
      images: [
        {
          url: siteConfig.ogImage,
          width: 512,
          height: 512,
          alt: `${tool.name} — ${siteConfig.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [siteConfig.ogImage],
    },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  };
}
