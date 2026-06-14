import type { ToolDefinition } from "@/features/tools/types";
import { toolMap } from "@/features/tools/registry/tools";

/** Top 8 most-used tools — visible without scrolling on home (available only). */
export const popularToolSlugs = [
  "json-formatter",
  "base64",
  "jwt-decoder",
  "uuid-generator",
  "regex-tester",
  "password-generator",
  "csv-viewer",
  "url-encode",
] as const;

export type PopularToolSlug = (typeof popularToolSlugs)[number];

export function getPopularTools(): ToolDefinition[] {
  return popularToolSlugs
    .map((slug) => toolMap[slug])
    .filter((tool): tool is ToolDefinition => Boolean(tool && tool.status === "available"));
}
