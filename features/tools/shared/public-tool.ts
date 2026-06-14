import type { ToolDefinition } from "@/features/tools/types";

/** Public-safe tool metadata for API responses (no internal fields). */
export type PublicTool = Pick<
  ToolDefinition,
  | "id"
  | "slug"
  | "name"
  | "description"
  | "category"
  | "tags"
  | "keywords"
  | "featured"
  | "status"
>;

export function toPublicTool(tool: ToolDefinition): PublicTool {
  return {
    id: tool.id,
    slug: tool.slug,
    name: tool.name,
    description: tool.description,
    category: tool.category,
    tags: tool.tags,
    keywords: tool.keywords,
    featured: tool.featured,
    status: tool.status,
  };
}

export function toPublicTools(tools: ToolDefinition[]): PublicTool[] {
  return tools.map(toPublicTool);
}
