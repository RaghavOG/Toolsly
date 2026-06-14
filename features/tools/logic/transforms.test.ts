import { describe, expect, it } from "vitest";
import {
  countWords,
  decodeJwt,
  explainRegexLocally,
  formatJson,
  isFullUrl,
  parseCsv,
  parseUrl,
  testRegex,
  transformBase64,
  transformUrl,
} from "@/features/tools/logic/transforms";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

describe("formatJson", () => {
  it("formats valid JSON", () => {
    const result = formatJson('{"a":1}');
    expect(result.output).toBe('{\n  "a": 1\n}');
  });

  it("returns generic error without debug", () => {
    const result = formatJson("{");
    expect(result.error).toBe("Invalid JSON input.");
    expect(result.debug).toBeUndefined();
  });

  it("returns line/column debug info when enabled", () => {
    const result = formatJson("{\n  bad\n}", true);
    expect(result.error).toMatch(/line \d+, column \d+/);
    expect(result.debug?.line).toBeGreaterThan(0);
  });
});

describe("decodeJwt", () => {
  it("decodes a standard JWT", () => {
    const result = decodeJwt(SAMPLE_JWT);
    expect(result.error).toBeUndefined();
    expect(result.output).toContain("=== HEADER ===");
    expect(result.output).toContain("=== PAYLOAD ===");
    expect(result.output).toContain("John Doe");
  });

  it("rejects malformed tokens", () => {
    expect(decodeJwt("a.b").error).toBe("Invalid JWT format.");
    expect(decodeJwt("not.a.jwt").error).toBe("Failed to decode JWT.");
  });
});

describe("testRegex", () => {
  it("finds matches", () => {
    const result = testRegex("\\d+", "Order 42");
    expect(result.output).toContain("42");
  });

  it("reports no matches", () => {
    expect(testRegex("\\d+", "no digits").output).toBe("No matches found.");
  });

  it("handles invalid patterns", () => {
    expect(testRegex("[", "text").error).toBe("Invalid regular expression.");
  });
});

describe("parseCsv", () => {
  it("formats CSV as aligned table", () => {
    const result = parseCsv("name,age\nAlice,30");
    expect(result.output).toContain("name");
    expect(result.output).toContain("Alice");
    expect(result.debug?.details).toContain("2 rows");
  });

  it("returns error for empty CSV", () => {
    expect(parseCsv("   ").output).toBe("");
  });
});

describe("transformBase64", () => {
  it("encodes and decodes text", () => {
    const encoded = transformBase64("hello", "encode");
    expect(encoded.output).toBe("aGVsbG8=");
    expect(transformBase64(encoded.output!, "decode").output).toBe("hello");
  });

  it("returns error for invalid decode input", () => {
    expect(transformBase64("!!!", "decode").error).toContain("decode");
  });
});

describe("parseUrl", () => {
  it("parses HTTP URLs", () => {
    const result = parseUrl("https://example.com/path?q=1#hash");
    expect(result.output).toContain("Protocol: https:");
    expect(result.output).toContain("Path: /path");
    expect(result.output).toContain("q: 1");
  });

  it("returns error for invalid URLs", () => {
    expect(parseUrl("not a url").error).toBe("Invalid URL.");
  });
});

describe("transformUrl", () => {
  it("encodes and decodes URI components", () => {
    expect(transformUrl("hello world", "encode").output).toBe("hello%20world");
    expect(transformUrl("hello%20world", "decode").output).toBe("hello world");
  });
});

describe("countWords", () => {
  it("counts words, characters, and lines", () => {
    const result = countWords("one two\nthree");
    expect(result.output).toContain("Words: 3");
    expect(result.output).toContain("Lines: 2");
  });

  it("handles empty input", () => {
    expect(countWords("   ").output).toContain("Words: 0");
  });
});

describe("isFullUrl", () => {
  it("accepts http(s) URLs", () => {
    expect(isFullUrl("https://example.com")).toBe(true);
  });

  it("rejects non-URLs", () => {
    expect(isFullUrl("ftp://example.com")).toBe(false);
    expect(isFullUrl("not-a-url")).toBe(false);
  });
});

describe("explainRegexLocally", () => {
  it("explains common tokens", () => {
    const explanation = explainRegexLocally("^\\d+$");
    expect(explanation).toContain("start of string");
    expect(explanation).toContain("digit");
  });

  it("falls back for plain literals", () => {
    expect(explainRegexLocally("abc")).toContain("literal");
  });
});
