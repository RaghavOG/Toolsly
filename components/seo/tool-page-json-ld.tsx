import type { ToolDefinition } from "@/features/tools/types";
import type { ToolSeoContent } from "@/lib/seo/tool-content";
import {
  buildBreadcrumbSchema,
  buildFaqPageSchema,
  buildHowToSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/json-ld";

type ToolPageJsonLdProps = {
  tool: ToolDefinition;
  seo: ToolSeoContent;
};

export function ToolPageJsonLd({ tool, seo }: ToolPageJsonLdProps) {
  const path = `/tools/${tool.slug}`;

  return (
    <>
      <JsonLd data={buildSoftwareApplicationSchema(tool, seo)} />
      <JsonLd data={buildFaqPageSchema(seo.faqs)} />
      <JsonLd data={buildHowToSchema(tool, seo)} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools" },
          { name: tool.name, path },
        ])}
      />
    </>
  );
}
