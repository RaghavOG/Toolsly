import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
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

  it("every available tool slug is wired in tool-workspace-lazy", () => {
    const lazySource = readFileSync(
      join(process.cwd(), "features/tools/components/tool-workspace-lazy.tsx"),
      "utf8",
    );
    const wired = new Set<string>();
    for (const match of lazySource.matchAll(/tool\.slug === "([^"]+)"/g)) {
      wired.add(match[1]);
    }
    for (const match of lazySource.matchAll(/\|\| tool\.slug === "([^"]+)"/g)) {
      wired.add(match[1]);
    }

    const missing = availableTools.map((t) => t.slug).filter((slug) => !wired.has(slug));
    expect(missing).toEqual([]);
  });
});
