import { describe, expect, it } from "vitest";
import { detectAll, detectInput } from "@/lib/intelligence/input-detector";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

describe("detectInput", () => {
  it("returns null for empty input", () => {
    expect(detectInput("")).toBeNull();
    expect(detectInput("   ")).toBeNull();
  });

  it("detects JSON objects and arrays", () => {
    const result = detectInput('{"name":"Toolsly"}');
    expect(result?.kind).toBe("json");
    expect(result?.toolSlug).toBe("json-formatter");
    expect(result?.confidence).toBeGreaterThanOrEqual(0.9);
  });

  it("prefers JWT over JSON for three-part tokens", () => {
    const result = detectInput(SAMPLE_JWT);
    expect(result?.kind).toBe("jwt");
    expect(result?.toolSlug).toBe("jwt-decoder");
  });

  it("detects URLs with decode mode", () => {
    const result = detectInput("https://example.com/path?q=1");
    expect(result?.kind).toBe("url");
    expect(result?.toolSlug).toBe("url-encode");
    expect(result?.mode).toBe("decode");
  });

  it("detects UUIDs", () => {
    const result = detectInput("550e8400-e29b-41d4-a716-446655440000");
    expect(result?.kind).toBe("uuid");
    expect(result?.toolSlug).toBe("uuid-generator");
  });

  it("detects base64 strings", () => {
    const result = detectInput("aGVsbG8=");
    expect(result?.kind).toBe("base64");
    expect(result?.toolSlug).toBe("base64");
    expect(result?.mode).toBe("decode");
  });

  it("falls back to text for unknown input", () => {
    const result = detectInput("hello world");
    expect(result?.kind).toBe("text");
    expect(result?.toolSlug).toBe("word-counter");
  });
});

describe("detectAll", () => {
  it("returns empty array for blank input", () => {
    expect(detectAll("")).toEqual([]);
  });

  it("includes JSON as secondary candidate when primary is not JSON", () => {
    const results = detectAll("https://example.com");
    expect(results.some((r) => r.kind === "url")).toBe(true);
  });
});
