import { tools } from "@/features/tools/registry";
import type { DetectionResult } from "@/lib/intelligence/input-detector";

export type AiGuideResult = {
  toolSlug: string;
  toolName: string;
  explanation: string;
  confidence: "high" | "medium" | "low";
};

const TOOL_CATALOG = tools
  .map((t) => `- ${t.slug}: ${t.name} — ${t.description}`)
  .join("\n");

export async function getAiToolSuggestion(
  apiKey: string,
  input: string,
): Promise<AiGuideResult | null> {
  const preview = input.slice(0, 500);

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.1,
      max_tokens: 200,
      messages: [
        {
          role: "system",
          content: `You are a routing assistant for Toolsly, a developer utility app. Given user input, pick the single best tool slug from this catalog. Respond ONLY with valid JSON: {"toolSlug":"...","explanation":"one short sentence","confidence":"high|medium|low"}

Available tools:
${TOOL_CATALOG}`,
        },
        {
          role: "user",
          content: `Route this input to the best tool:\n\n${preview}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed (${response.status})`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };

  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) return null;

  try {
    const parsed = JSON.parse(content) as {
      toolSlug: string;
      explanation: string;
      confidence: "high" | "medium" | "low";
    };
    const tool = tools.find((t) => t.slug === parsed.toolSlug);
    if (!tool) return null;
    return {
      toolSlug: parsed.toolSlug,
      toolName: tool.name,
      explanation: parsed.explanation,
      confidence: parsed.confidence,
    };
  } catch {
    return null;
  }
}

export function mergeAiWithDetection(
  detection: DetectionResult | null,
  ai: AiGuideResult | null,
): { slug: string; label: string; source: "detect" | "ai" | "detect+ai" } | null {
  if (detection && detection.confidence >= 0.85) {
    return { slug: detection.toolSlug, label: detection.label, source: "detect" };
  }
  if (ai && ai.confidence === "high") {
    return { slug: ai.toolSlug, label: ai.toolName, source: "ai" };
  }
  if (detection) {
    return { slug: detection.toolSlug, label: detection.label, source: "detect" };
  }
  if (ai) {
    return { slug: ai.toolSlug, label: ai.toolName, source: "ai" };
  }
  return null;
}
