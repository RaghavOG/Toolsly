import { describe, expect, it } from "vitest";
import {
  looksLikeNaturalLanguage,
  resolveNaturalLanguage,
  resolveNaturalLanguageCandidates,
} from "@/lib/intelligence/nl-router";

describe("looksLikeNaturalLanguage", () => {
  it("detects multi-word natural language queries", () => {
    expect(looksLikeNaturalLanguage("format my json")).toBe(true);
  });

  it("detects known single-token intents", () => {
    expect(looksLikeNaturalLanguage("kanban")).toBe(true);
    expect(looksLikeNaturalLanguage("uuid")).toBe(true);
    expect(looksLikeNaturalLanguage("jwt")).toBe(true);
  });

  it("rejects unknown single tokens", () => {
    expect(looksLikeNaturalLanguage("hello")).toBe(false);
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

  it("prefers json-to-typescript over generic json", () => {
    expect(resolveNaturalLanguage("json to typescript")?.slug).toBe("json-to-typescript");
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

  it("routes validate json to json-validator", () => {
    expect(resolveNaturalLanguage("validate json")?.slug).toBe("json-validator");
  });

  it("routes compress image", () => {
    expect(resolveNaturalLanguage("compress image")?.slug).toBe("image-compressor");
  });

  it("prefers resize image over compress", () => {
    expect(resolveNaturalLanguage("resize image")?.slug).toBe("image-resizer");
  });

  it("routes hash generator intent", () => {
    expect(resolveNaturalLanguage("hash generator")?.slug).toBe("hash-generator");
  });

  it("routes kanban board", () => {
    expect(resolveNaturalLanguage("open kanban board")?.slug).toBe("kanban-board");
    expect(resolveNaturalLanguage("kanban")?.slug).toBe("kanban-board");
  });

  it("routes curl to fetch without filler breaking it", () => {
    expect(resolveNaturalLanguage("convert curl to fetch please")?.slug).toBe("curl-to-fetch");
  });

  it("strips filler words before matching", () => {
    expect(resolveNaturalLanguage("please help me format my json")?.slug).toBe("json-formatter");
  });

  it("returns ranked candidates", () => {
    const candidates = resolveNaturalLanguageCandidates("json");
    expect(candidates.length).toBeGreaterThan(0);
    expect(candidates[0]?.slug).toBe("json-formatter");
  });
});
