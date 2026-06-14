import { describe, expect, it } from "vitest";
import { formatHashOutput, hashText, hashTextAll } from "@/features/tools/logic/hashes";

describe("hashText", () => {
  it("hashes text with SHA-256", async () => {
    const hash = await hashText("hello", "SHA-256");
    expect(hash).toHaveLength(64);
    expect(hash).toMatch(/^[a-f0-9]+$/);
  });

  it("returns all algorithms", async () => {
    const hashes = await hashTextAll("toolsly");
    expect(Object.keys(hashes)).toEqual(["SHA-1", "SHA-256", "SHA-384", "SHA-512"]);
    expect(formatHashOutput(hashes)).toContain("SHA-256:");
  });
});
