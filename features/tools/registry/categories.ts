import type { ToolCategory } from "@/features/tools/types";

export const toolCategories: ToolCategory[] = [
  {
    id: "developer",
    name: "Developer",
    description: "JSON, APIs, and everyday dev utilities.",
  },
  {
    id: "encoding",
    name: "Encoding",
    description: "Encode and decode common formats.",
  },
  {
    id: "text",
    name: "Text",
    description: "Counters, converters, and text cleanup.",
  },
  {
    id: "security",
    name: "Security",
    description: "Passwords, hashes, and token helpers.",
  },
  {
    id: "productivity",
    name: "Productivity",
    description: "Quick utilities for daily workflows.",
  },
];

export const toolCategoryMap = Object.fromEntries(
  toolCategories.map((category) => [category.id, category]),
) as Record<ToolCategory["id"], ToolCategory>;
