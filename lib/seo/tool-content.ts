import type { ToolDefinition } from "@/features/tools/types";
import { getToolSeo, type ToolSeoConfig } from "@/features/tools/registry/seo";

export type ToolSeoContent = ToolSeoConfig & {
  whatIsHeading: string;
  howToHeading: string;
};

export function buildToolSeoContent(tool: ToolDefinition): ToolSeoContent {
  const seo = getToolSeo(tool.slug);

  if (seo) {
    return {
      ...seo,
      whatIsHeading: `What is ${tool.name.toLowerCase()}?`,
      howToHeading: `How to use this ${tool.name.toLowerCase()}`,
    };
  }

  return {
    primaryKeyword: tool.name.toLowerCase(),
    secondaryKeywords: tool.keywords,
    metaTitle: `${tool.name} Online (Free & Private)`,
    metaDescription: `${tool.description} Runs locally in your browser — free and private.`,
    relatedSlugs: [],
    whatIs: tool.description,
    howToUse: ["Paste your input.", "Get instant output.", "Copy the result."],
    whyUse: "Toolsly processes everything locally. Your data never leaves your browser.",
    exampleInput: "…",
    exampleOutput: "…",
    faqs: [
      {
        question: `Is the ${tool.name} free?`,
        answer: "Yes. Toolsly is free with no account required.",
      },
      {
        question: "Is my data uploaded?",
        answer: "No. All tools run locally in your browser.",
      },
    ],
    whatIsHeading: `What is ${tool.name}?`,
    howToHeading: `How to use ${tool.name}`,
  };
}
