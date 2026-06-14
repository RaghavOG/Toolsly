import { describe, expect, it } from "vitest";
import { looksLikeNaturalLanguage, resolveNaturalLanguage } from "@/lib/intelligence/nl-router";

describe("looksLikeNaturalLanguage", () => {
  it("detects multi-word natural language queries", () => {
    expect(looksLikeNaturalLanguage("format my json")).toBe(true);
  });

  it("rejects JSON-like input", () => {
    expect(looksLikeNaturalLanguage('{"a":1}')).toBe(false);
  });

  it("rejects JWT-like input", () => {
    expect(looksLikeNaturalLanguage("eyJhbGciOiJIUzI1NiJ9.payload.sig")).toBe(false);
  });

  it("rejects URLs", () => {
    expect(looksLikeNaturalLanguage("https://example.com")).toBe(false);
  });
});

describe("resolveNaturalLanguage", () => {
  it("returns null for empty query", () => {
    expect(resolveNaturalLanguage("")).toBeNull();
  });

  it("routes format json intent to json-formatter", () => {
    const route = resolveNaturalLanguage("format json please");
    expect(route?.slug).toBe("json-formatter");
    expect(route?.confidence).toBeGreaterThan(0.9);
  });

  it("routes jwt decode intent", () => {
    expect(resolveNaturalLanguage("decode jwt token")?.slug).toBe("jwt-decoder");
  });

  it("routes base64 decode intent", () => {
    expect(resolveNaturalLanguage("base64 decode this")?.slug).toBe("base64");
  });

  it("routes uuid generator intent", () => {
    expect(resolveNaturalLanguage("generate uuid")?.slug).toBe("uuid-generator");
  });

  it("routes validate json to json-formatter", () => {
    expect(resolveNaturalLanguage("validate json")?.slug).toBe("json-formatter");
  });

  it("skips unavailable tools for coming-soon intents", () => {
    expect(resolveNaturalLanguage("compress image")?.slug).toBe("image-compressor");
  });

  it("routes hash generator intent", () => {
    expect(resolveNaturalLanguage("hash generator")?.slug).toBe("hash-generator");
  });
});
