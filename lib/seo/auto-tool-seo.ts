import { getToolsByCategory } from "@/features/tools/registry";
import type { ToolSeoConfig } from "@/features/tools/registry/seo";
import type { ToolDefinition } from "@/features/tools/types";

function pickRelatedSlugs(tool: ToolDefinition, limit = 3): string[] {
  return getToolsByCategory(tool.category)
    .filter((candidate) => candidate.slug !== tool.slug && candidate.status === "available")
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, limit)
    .map((candidate) => candidate.slug);
}

function buildPrimaryKeyword(tool: ToolDefinition): string {
  return tool.keywords[0] ?? tool.name.toLowerCase();
}

function buildSecondaryKeywords(tool: ToolDefinition, primaryKeyword: string): string[] {
  const extras = [
    ...tool.keywords.slice(1),
    ...tool.tags,
    `${primaryKeyword} online`,
    `free ${primaryKeyword}`,
    `${primaryKeyword} browser`,
  ];

  return [...new Set(extras.map((keyword) => keyword.toLowerCase()))].filter(
    (keyword) => keyword !== primaryKeyword,
  );
}

/** Generates SEO copy for tools without hand-written registry entries. */
export function buildAutoToolSeo(tool: ToolDefinition): ToolSeoConfig {
  const primaryKeyword = buildPrimaryKeyword(tool);
  const secondaryKeywords = buildSecondaryKeywords(tool, primaryKeyword);
  const toolLabel = tool.name.toLowerCase();

  return {
    primaryKeyword,
    secondaryKeywords,
    metaTitle: `${tool.name} Online (Free, Fast & Private)`,
    metaDescription: `${tool.description} Free on toolsly.raghavsingla.tech — runs entirely in your browser. Instant, private, no uploads or sign-up.`,
    relatedSlugs: pickRelatedSlugs(tool),
    whatIs: `${tool.name} is a browser-based utility that ${tool.description.charAt(0).toLowerCase()}${tool.description.slice(1)}`,
    howToUse: [
      `Open ${tool.name} and paste or type your input.`,
      "The result updates instantly in your browser.",
      "Copy, download, or continue editing — nothing is sent to a server.",
    ],
    whyUse: `Toolsly runs ${toolLabel} locally on your device. Your data stays private — ideal for production configs, tokens, and sensitive content.`,
    exampleInput: "Paste your input here…",
    exampleOutput: "Your transformed output appears instantly.",
    faqs: [
      {
        question: `Is ${tool.name} free to use?`,
        answer: "Yes. Toolsly is completely free with no account or usage limits.",
      },
      {
        question: `Does ${tool.name} upload my data?`,
        answer: "No. All processing happens in your browser. Your input never leaves your device.",
      },
      {
        question: `Do I need to install anything for ${tool.name}?`,
        answer: "No. It works in any modern browser — just open the page and start using it.",
      },
    ],
  };
}
