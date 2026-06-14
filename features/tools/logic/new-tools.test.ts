import { describe, expect, it } from "vitest";
import { csvToJson, jsonToCsv } from "@/features/tools/logic/csv-json";
import { computeHmac } from "@/features/tools/logic/hmac";
import {
  analyzePasswordStrength,
  generateRandomNumber,
  generateSecureToken,
} from "@/features/tools/logic/security-ops";
import { cleanText, findReplaceText } from "@/features/tools/logic/text-cleanup";
import { convertUnit } from "@/features/tools/logic/unit-convert";
import { transformUnicode } from "@/features/tools/logic/unicode";

describe("security-ops", () => {
  it("analyzes weak passwords", () => {
    const result = analyzePasswordStrength("123");
    expect(result.output).toContain("Very weak");
  });

  it("generates tokens with requested length", () => {
    expect(generateSecureToken(32, "hex")).toHaveLength(32);
  });

  it("generates random numbers in range", () => {
    const nums = generateRandomNumber(1, 10, 3).split("\n").map(Number);
    expect(nums).toHaveLength(3);
    nums.forEach((n) => {
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(10);
    });
  });
});

describe("hmac", () => {
  it("computes deterministic hmac", async () => {
    const a = await computeHmac("hello", "secret", "SHA-256");
    const b = await computeHmac("hello", "secret", "SHA-256");
    expect(a).toBe(b);
    expect(a.length).toBeGreaterThan(0);
  });
});

describe("unicode", () => {
  it("encodes and decodes unicode escapes", () => {
    const encoded = transformUnicode("café", "encode");
    expect(encoded.output).toContain("\\u");
    const decoded = transformUnicode(encoded.output, "decode");
    expect(decoded.output).toBe("café");
  });
});

describe("text-cleanup", () => {
  it("trims lines", () => {
    expect(cleanText("  a  \n  b  ", "trim").output).toBe("a\nb");
  });

  it("replaces text", () => {
    expect(findReplaceText("hello world", "world", "toolsly", false).output).toBe("hello toolsly");
  });
});

describe("unit-convert", () => {
  it("converts kilometers to meters", () => {
    const result = convertUnit("1", "km", "m", "length");
    expect(result.output).toContain("1000");
  });
});

describe("csv-json", () => {
  it("converts csv to json", () => {
    const result = csvToJson("a,b\n1,2");
    expect(JSON.parse(result.output)).toEqual([{ a: "1", b: "2" }]);
  });

  it("converts json to csv", () => {
    const result = jsonToCsv('[{"a":"1","b":"2"}]');
    expect(result.output).toContain("a,b");
    expect(result.output).toContain("1,2");
  });
});

describe("batch-2 tools", () => {
  it("minifies via jsonToTypeScript", async () => {
    const { jsonToTypeScript } = await import("@/features/tools/logic/json-to-typescript");
    expect(jsonToTypeScript('{"name":"Toolsly"}').output).toContain("export type Root");
  });

  it("parses cron", async () => {
    const { parseCronExpression } = await import("@/features/tools/logic/cron");
    expect(parseCronExpression("0 9 * * *").output).toContain("hour");
  });

  it("diffs text lines", async () => {
    const { diffText } = await import("@/features/tools/logic/text-diff");
    expect(diffText("a\nb", "a\nc").output).toContain("+ c");
  });

  it("looks up http 404", async () => {
    const { lookupHttpStatus } = await import("@/features/tools/logic/web-info");
    expect(lookupHttpStatus("404").output).toContain("Not Found");
  });

  it("generates fake data", async () => {
    const { generateFakeData } = await import("@/features/tools/logic/fake-data");
    const result = generateFakeData(2, "person");
    expect(JSON.parse(result.output)).toHaveLength(2);
  });
});
