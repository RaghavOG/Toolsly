import type { ToolDefinition } from "@/features/tools/types";
import { toolCategoryMap } from "@/features/tools/registry";

export function toolBreadcrumb(tool: ToolDefinition) {
  const category = toolCategoryMap[tool.category];
  return [{ label: category.name, href: "/tools" }, { label: tool.name }];
}
