import { describe, expect, it } from "vitest";
import { convertColor } from "@/features/tools/logic/color-convert";
import { transformLines } from "@/features/tools/logic/line-ops";

describe("transformLines", () => {
  it("sorts lines ascending", () => {
    expect(transformLines("c\na\nb", "asc").output).toBe("a\nb\nc");
  });

  it("deduplicates lines", () => {
    const result = transformLines("a\nb\na", "dedupe");
    expect(result.output).toBe("a\nb");
    expect(result.debug?.message).toContain("duplicate");
  });
});

describe("convertColor", () => {
  it("converts hex to all formats", () => {
    const result = convertColor("#ff0000", "rgb");
    expect(result.output).toContain("RGB:  rgb(255, 0, 0)");
    expect(result.output).toContain("Selected: rgb(255, 0, 0)");
  });

  it("returns error for invalid color", () => {
    expect(convertColor("not-a-color", "hex").error).toBeTruthy();
  });
});
