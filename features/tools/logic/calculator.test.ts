import { describe, expect, it } from "vitest";
import { getToolBySlug } from "@/features/tools/registry/tools";

describe("calculator tool", () => {
  it("is registered as an available tool page", () => {
    expect(getToolBySlug("calculator")).toMatchObject({
      name: "Calculator",
      status: "available",
      category: "productivity",
    });
  });
});
