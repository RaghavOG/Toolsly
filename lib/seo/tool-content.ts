import type { ToolDefinition } from "@/features/tools/types";
import { getToolSeo, type ToolSeoConfig } from "@/features/tools/registry/seo";
import { buildAutoToolSeo } from "@/lib/seo/auto-tool-seo";

export type ToolSeoContent = ToolSeoConfig & {
  whatIsHeading: string;
  howToHeading: string;
};

export function buildToolSeoContent(tool: ToolDefinition): ToolSeoContent {
  const seo = getToolSeo(tool.slug);
  const relatedSlugs =
    seo.relatedSlugs.length > 0 ? seo.relatedSlugs : buildAutoToolSeo(tool).relatedSlugs;

  return {
    ...seo,
    relatedSlugs,
    whatIsHeading: `What is ${tool.name.toLowerCase()}?`,
    howToHeading: `How to use ${tool.name.toLowerCase()}`,
  };
}
