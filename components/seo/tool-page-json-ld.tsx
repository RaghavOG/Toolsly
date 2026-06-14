import { siteConfig } from "@/lib/config/site";
import type { ToolDefinition } from "@/features/tools/types";
import type { ToolSeoContent } from "@/lib/seo/tool-content";
import { JsonLd } from "@/components/seo/json-ld";

type ToolPageJsonLdProps = {
  tool: ToolDefinition;
  seo: ToolSeoContent;
};

export function ToolPageJsonLd({ tool, seo }: ToolPageJsonLdProps) {
  const url = `${siteConfig.url}/tools/${tool.slug}`;

  const softwareApp = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: seo.metaDescription,
    url,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: seo.secondaryKeywords.join(", "),
  };

  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: seo.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${siteConfig.url}/tools` },
      { "@type": "ListItem", position: 3, name: tool.name, item: url },
    ],
  };

  return (
    <>
      <JsonLd data={softwareApp} />
      <JsonLd data={faqPage} />
      <JsonLd data={breadcrumb} />
    </>
  );
}
