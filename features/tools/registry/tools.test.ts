import { describe, expect, it } from "vitest";
import {
  availableTools,
  getToolBySlug,
  getToolsByCategory,
  searchTools,
  toolMap,
  tools,
} from "@/features/tools/registry/tools";
import { getPopularTools, popularToolSlugs } from "@/features/tools/registry/popular";
import { toolCategories } from "@/features/tools/registry/categories";

describe("tool registry", () => {
  it("has unique slugs and ids", () => {
    const slugs = tools.map((t) => t.slug);
    const ids = tools.map((t) => t.id);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("maps every tool by slug", () => {
    for (const tool of tools) {
      expect(toolMap[tool.slug]).toEqual(tool);
    }
  });

  it("getToolBySlug returns tool or undefined", () => {
    expect(getToolBySlug("json-formatter")?.name).toBe("JSON Formatter");
    expect(getToolBySlug("missing-tool")).toBeUndefined();
  });

  it("searchTools matches name, tags, and keywords", () => {
    const hits = searchTools("base64");
    expect(hits.some((t) => t.slug === "base64")).toBe(true);
  });

  it("getToolsByCategory filters correctly", () => {
    const encoding = getToolsByCategory("encoding");
    expect(encoding.every((t) => t.category === "encoding")).toBe(true);
    expect(encoding.length).toBeGreaterThan(0);
  });

  it("availableTools only includes available status", () => {
    expect(availableTools.every((t) => t.status === "available")).toBe(true);
  });

  it("popular tools resolve from registry and are available", () => {
    const popular = getPopularTools();
    expect(popular.length).toBe(popularToolSlugs.length);
    expect(popular.every((t) => t.status === "available")).toBe(true);
  });

  it("every tool category is valid", () => {
    const categoryIds = new Set(toolCategories.map((c) => c.id));
    for (const tool of tools) {
      expect(categoryIds.has(tool.category)).toBe(true);
    }
  });
});
