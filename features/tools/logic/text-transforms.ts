import type { TransformResult } from "@/features/tools/logic/transforms";

export type CaseMode = "upper" | "lower" | "title" | "sentence" | "camel" | "pascal" | "snake" | "kebab";

export function convertCase(input: string, mode: CaseMode): TransformResult {
  if (!input) return { output: "" };

  switch (mode) {
    case "upper":
      return { output: input.toUpperCase() };
    case "lower":
      return { output: input.toLowerCase() };
    case "title":
      return {
        output: input.replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()),
      };
    case "sentence":
      return {
        output: input
          .toLowerCase()
          .replace(/(^\s*\w|[.!?]\s+\w)/g, (char) => char.toUpperCase()),
      };
    case "camel": {
      const words = tokenizeWords(input);
      return {
        output: words
          .map((word, i) =>
            i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
          )
          .join(""),
      };
    }
    case "pascal": {
      const words = tokenizeWords(input);
      return {
        output: words.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(""),
      };
    }
    case "snake":
      return { output: tokenizeWords(input).join("_").toLowerCase() };
    case "kebab":
      return { output: tokenizeWords(input).join("-").toLowerCase() };
    default:
      return { output: input };
  }
}

function tokenizeWords(input: string): string[] {
  return input
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const HTML_ESCAPE: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function transformHtmlEntity(input: string, mode: "encode" | "decode"): TransformResult {
  if (!input.trim()) return { output: "" };

  if (mode === "encode") {
    return {
      output: input.replace(/[&<>"']/g, (char) => HTML_ESCAPE[char] ?? char),
    };
  }

  try {
    const textarea = typeof document !== "undefined" ? document.createElement("textarea") : null;
    if (textarea) {
      textarea.innerHTML = input;
      return { output: textarea.value };
    }
    return {
      output: input
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'"),
    };
  } catch {
    return { output: "", error: "Failed to decode HTML entities." };
  }
}

export function generateSlug(input: string): TransformResult {
  if (!input.trim()) return { output: "" };
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return { output: slug || "" };
}

const LOREM_WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
  "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
];

export function generateLorem(paragraphs: number, wordsPerParagraph = 50): TransformResult {
  const count = Math.max(1, Math.min(paragraphs, 10));
  const words = Math.max(10, Math.min(wordsPerParagraph, 200));
  const blocks: string[] = [];

  for (let p = 0; p < count; p++) {
    const sentenceWords: string[] = [];
    for (let w = 0; w < words; w++) {
      sentenceWords.push(LOREM_WORDS[(p * words + w) % LOREM_WORDS.length]);
    }
    sentenceWords[0] = sentenceWords[0].charAt(0).toUpperCase() + sentenceWords[0].slice(1);
    blocks.push(`${sentenceWords.join(" ")}.`);
  }

  return { output: blocks.join("\n\n") };
}
