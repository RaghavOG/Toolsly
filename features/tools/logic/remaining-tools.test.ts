import { describe, expect, it } from "vitest";
import { countCharacters } from "@/features/tools/logic/character-count";
import { calculateDate } from "@/features/tools/logic/date-calc";
import { buildRestRequest } from "@/features/tools/logic/rest-request";
import { typescriptToJsonSchema } from "@/features/tools/logic/typescript-schema";
import { convertTimezone } from "@/features/tools/logic/timezone";

describe("remaining tools", () => {
  it("generates schema from typescript", () => {
    const result = typescriptToJsonSchema("export interface User { id: number; name: string; }");
    expect(result.output).toContain('"type": "object"');
  });

  it("builds rest request", () => {
    const result = buildRestRequest({
      method: "GET",
      url: "https://api.test.com",
      headers: "",
      body: "",
    });
    expect(result.output).toContain("fetch");
    expect(result.output).toContain("curl");
  });

  it("counts characters", () => {
    expect(countCharacters("abc").output).toContain("Characters:              3");
  });

  it("converts timezone", () => {
    const result = convertTimezone("2024-06-01T12:00:00Z", "UTC", "UTC");
    expect(result.output).toContain("UTC");
  });

  it("calculates date diff", () => {
    const result = calculateDate("2024-01-01", "2024-01-08", "diff-days");
    expect(result.output).toContain("7 day");
  });
});
