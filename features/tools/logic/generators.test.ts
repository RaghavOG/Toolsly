import { describe, expect, it } from "vitest";
import { generatePassword, generateUuid, isValidUuid } from "@/features/tools/logic/generators";

describe("generatePassword", () => {
  it("returns empty string for non-positive length", () => {
    expect(generatePassword(0)).toBe("");
    expect(generatePassword(-1)).toBe("");
  });

  it("returns password of requested length", () => {
    expect(generatePassword(24)).toHaveLength(24);
  });

  it("uses only allowed charset characters", () => {
    const allowed = /^[a-zA-Z0-9!@#$%^&*]+$/;
    expect(generatePassword(100)).toMatch(allowed);
  });
});

describe("generateUuid", () => {
  it("returns RFC 4122 formatted UUID", () => {
    expect(isValidUuid(generateUuid())).toBe(true);
  });
});

describe("isValidUuid", () => {
  it("accepts valid UUIDs", () => {
    expect(isValidUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
  });

  it("rejects invalid UUIDs", () => {
    expect(isValidUuid("not-a-uuid")).toBe(false);
    expect(isValidUuid("550e8400-e29b-41d4-a716")).toBe(false);
  });
});
