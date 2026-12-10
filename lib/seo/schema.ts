import { availableTools } from "@/features/tools/registry";
import { siteConfig } from "@/lib/config/site";
import { absoluteUrl } from "@/lib/seo/urls";
import type { ToolDefinition } from "@/features/tools/types";
import type { ToolSeoContent } from "@/lib/seo/tool-content";

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteConfig.productionUrl}/#organization`,
    name: siteConfig.name,
    url: siteConfig.productionUrl,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(siteConfig.icon),
    },
    image: absoluteUrl(siteConfig.icon),
    description: siteConfig.description,
    sameAs: [siteConfig.links.github, siteConfig.links.linkedin],
    founder: {
      "@type": "Person",
      name: siteConfig.author.name,
      url: siteConfig.links.authorGithub,
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: siteConfig.links.github,
    },
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.productionUrl}/#website`,
    name: siteConfig.name,
    alternateName: ["Toolsly", "Toolsly Developer Tools"],
    url: siteConfig.productionUrl,
    description: siteConfig.description,
    inLanguage: "en-US",
    publisher: {
      "@id": `${siteConfig.productionUrl}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.productionUrl}/tools?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildWebApplicationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${siteConfig.productionUrl}/#app`,
    name: siteConfig.name,
    alternateName: "Toolsly",
    description: siteConfig.description,
    url: siteConfig.productionUrl,
    image: absoluteUrl(siteConfig.icon),
    applicationCategory: "DeveloperApplication",
    applicationSubCategory: "DeveloperTools",
    operatingSystem: "Any",
    browserRequirements: "Requires a modern web browser with JavaScript enabled.",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "JSON formatter and validator",
      "Base64 encode and decode",
      "JWT decoder",
      "UUID generator",
      "Regex tester",
      "Password generator",
      "Local-first browser processing",
      `${availableTools.length}+ free developer utilities`,
    ],
    author: {
      "@type": "Person",
      name: siteConfig.author.name,
      url: siteConfig.links.authorGithub,
    },
    publisher: {
      "@id": `${siteConfig.productionUrl}/#organization`,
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
    image: absoluteUrl(`/tools/${tool.slug}/opengraph-image`),
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: [seo.primaryKeyword, ...seo.secondaryKeywords.slice(0, 5)].join(", "),
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.productionUrl,
    },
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
      url: siteConfig.productionUrl,
    },
    mainEntity: buildItemListSchema(name, description, tools),
  };
}

export function buildHomeFaqSchema() {
  return buildFaqPageSchema([
    {
      question: "What is Toolsly?",
      answer:
        "Toolsly (toolsly.raghavsingla.tech) is a local-first developer utility workspace with free online tools for JSON, encoding, text, security, and productivity — all running in your browser.",
    },
    {
      question: "Is Toolsly free?",
      answer: "Yes. Every tool on toolsly.raghavsingla.tech is free with no account, no uploads, and no usage limits.",
    },
    {
      question: "Does Toolsly upload my data?",
      answer:
        "No. All tools process data locally in your browser. Your input never leaves your device.",
    },
    {
      question: "What tools are available on Toolsly?",
      answer:
        "Toolsly includes JSON formatters, Base64 and URL encoders, JWT decoders, UUID generators, regex testers, password generators, hash tools, kanban boards, and dozens more developer utilities.",
    },
    {
      question: "What is the official Toolsly website?",
      answer: "The official website is https://toolsly.raghavsingla.tech.",
    },
  ]);
}
