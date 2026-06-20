import { siteConfig } from "@/lib/config/site";
import { absoluteUrl } from "@/lib/seo/urls";
import type { ToolDefinition } from "@/features/tools/types";
import type { ToolSeoContent } from "@/lib/seo/tool-content";

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: absoluteUrl(siteConfig.icon),
    description: siteConfig.description,
    sameAs: [siteConfig.links.github, siteConfig.links.linkedin],
    founder: {
      "@type": "Person",
      name: siteConfig.author.name,
      url: siteConfig.links.authorGithub,
    },
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: "en-US",
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.url}/tools?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildWebApplicationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    image: absoluteUrl(siteConfig.icon),
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires a modern web browser with JavaScript enabled.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    author: {
      "@type": "Person",
      name: siteConfig.author.name,
      url: siteConfig.links.authorGithub,
    },
  };
}

export function buildSoftwareApplicationSchema(tool: ToolDefinition, seo: ToolSeoContent) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: seo.metaDescription,
    url: absoluteUrl(`/tools/${tool.slug}`),
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: [seo.primaryKeyword, ...seo.secondaryKeywords.slice(0, 5)].join(", "),
    isAccessibleForFree: true,
  };
}

export function buildFaqPageSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function buildHowToSchema(tool: ToolDefinition, seo: ToolSeoContent) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to use ${tool.name}`,
    description: seo.metaDescription,
    step: seo.howToUse.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step,
      text: step,
    })),
  };
}

export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildItemListSchema(
  name: string,
  description: string,
  tools: ToolDefinition[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    description,
    numberOfItems: tools.length,
    itemListElement: tools.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: absoluteUrl(`/tools/${tool.slug}`),
    })),
  };
}

export function buildCollectionPageSchema(
  name: string,
  description: string,
  path: string,
  tools: ToolDefinition[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: absoluteUrl(path),
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntity: buildItemListSchema(name, description, tools),
  };
}

export function buildHomeFaqSchema() {
  return buildFaqPageSchema([
    {
      question: "What is Toolsly?",
      answer:
        "Toolsly is a local-first developer utility workspace with free online tools for JSON, encoding, text, security, and productivity — all running in your browser.",
    },
    {
      question: "Is Toolsly free?",
      answer: "Yes. Every tool is free with no account, no uploads, and no usage limits.",
    },
    {
      question: "Does Toolsly upload my data?",
      answer:
        "No. All tools process data locally in your browser. Your input never leaves your device.",
    },
    {
      question: "What tools are available on Toolsly?",
      answer:
        "Toolsly includes JSON formatters, Base64 and URL encoders, JWT decoders, UUID generators, regex testers, password generators, hash tools, and dozens more developer utilities.",
    },
  ]);
}
