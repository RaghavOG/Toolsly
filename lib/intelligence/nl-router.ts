import { searchTools, toolMap } from "@/features/tools/registry/tools";

export type NlRoute = {
  slug: string;
  label: string;
  confidence: number;
  reason: string;
};

const NL_PATTERNS: { pattern: RegExp; slug: string; label: string }[] = [
  { pattern: /json\s+to\s+(ts|typescript)/i, slug: "json-formatter", label: "JSON Formatter" },
  { pattern: /convert\s+json/i, slug: "json-formatter", label: "JSON Formatter" },
  { pattern: /format\s+json|prettify\s+json|beautify\s+json/i, slug: "json-formatter", label: "JSON Formatter" },
  { pattern: /validate\s+json|check\s+json/i, slug: "json-formatter", label: "JSON Formatter" },
  { pattern: /compare\s+json|diff\s+json/i, slug: "json-compare", label: "JSON Compare" },
  { pattern: /decode\s+jwt|jwt\s+decode|inspect\s+jwt/i, slug: "jwt-decoder", label: "JWT Decoder" },
  { pattern: /base64\s+decode|decode\s+base64/i, slug: "base64", label: "Base64" },
  { pattern: /base64\s+encode|encode\s+base64/i, slug: "base64", label: "Base64" },
  { pattern: /url\s+encode|encode\s+url/i, slug: "url-encode", label: "URL Encode" },
  { pattern: /url\s+decode|decode\s+url|parse\s+url/i, slug: "url-encode", label: "URL Parser" },
  { pattern: /generate\s+uuid|uuid\s+generator|new\s+uuid/i, slug: "uuid-generator", label: "UUID Generator" },
  { pattern: /regex\s+test|test\s+regex|regular\s+expression/i, slug: "regex-tester", label: "Regex Tester" },
  { pattern: /word\s+count|count\s+words/i, slug: "word-counter", label: "Word Counter" },
  { pattern: /password\s+generat|generate\s+password/i, slug: "password-generator", label: "Password Generator" },
  { pattern: /hash\s+generat|sha\s*256|checksum/i, slug: "hash-generator", label: "Hash Generator" },
  { pattern: /compress\s+image|resize\s+image|optimize\s+image/i, slug: "image-compressor", label: "Image Compressor" },
  { pattern: /view\s+csv|csv\s+viewer|open\s+csv/i, slug: "csv-viewer", label: "CSV Viewer" },
];

export function looksLikeNaturalLanguage(text: string): boolean {
  const t = text.trim();
  if (t.length < 4) return false;
  if (t.startsWith("{") || t.startsWith("[") || t.startsWith("eyJ")) return false;
  try {
    new URL(t);
    return false;
  } catch {
    /* not a url */
  }
  return /[a-z]{3,}/i.test(t) && /\s/.test(t);
}

export function resolveNaturalLanguage(query: string): NlRoute | null {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  for (const { pattern, slug } of NL_PATTERNS) {
    if (!pattern.test(normalized)) continue;
    const tool = toolMap[slug];
    if (tool?.status !== "available") continue;
    return {
      slug: tool.slug,
      label: tool.name,
      confidence: 0.92,
      reason: `Matched: "${query.trim()}"`,
    };
  }

  const searchHits = searchTools(normalized).filter((tool) => tool.status === "available");
  if (searchHits.length === 1) {
    return {
      slug: searchHits[0].slug,
      label: searchHits[0].name,
      confidence: 0.75,
      reason: "Single tool name match",
    };
  }

  return null;
}
