import { describe, expect, it } from "vitest";
import { getToolIcon, categoryIcons } from "@/lib/design/tool-icons";
import { toolCategories } from "@/features/tools/registry/categories";
import { availableTools } from "@/features/tools/registry/tools";
import { Sparkles } from "lucide-react";

describe("tool-icons", () => {
  it("returns icon for known tool slugs", () => {
    expect(getToolIcon("json-formatter")).not.toBe(Sparkles);
    expect(getToolIcon("base64")).not.toBe(Sparkles);
  });

  it("falls back to Sparkles for unknown slugs", () => {
    expect(getToolIcon("unknown-tool")).toBe(Sparkles);
  });

  it("defines icon for every category", () => {
    for (const category of toolCategories) {
      expect(categoryIcons[category.id]).toBeTruthy();
    }
  });

  it("defines icon for every available tool", () => {
    for (const tool of availableTools) {
      expect(getToolIcon(tool.slug)).toBeTruthy();
    }
  });
});
