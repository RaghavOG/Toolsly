import { describe, expect, it } from "vitest";
import {
  beautifyJson,
  compareJson,
  minifyJson,
  sortJsonKeys,
  stripJsonComments,
  validateJson,
  validateJsonReport,
} from "@/features/tools/logic/json-ops";

describe("stripJsonComments", () => {
  it("removes line comments outside strings", () => {
    const input = '{ "a": 1 } // trailing comment';
    expect(stripJsonComments(input)).toBe('{ "a": 1 } ');
  });

  it("preserves // inside string values", () => {
    const input = '{ "url": "https://example.com" }';
    expect(stripJsonComments(input)).toBe(input);
  });

  it("removes block comments", () => {
    const input = '/* header */ { "a": 1 }';
    expect(stripJsonComments(input)).toBe(" { \"a\": 1 }");
  });
});

describe("sortJsonKeys", () => {
  it("sorts object keys recursively", () => {
    const sorted = sortJsonKeys({ z: 1, a: { y: 2, b: 3 }, m: [ { c: 1, a: 2 } ] });
    expect(Object.keys(sorted as Record<string, unknown>)).toEqual(["a", "m", "z"]);
  });
});

describe("beautifyJson", () => {
  it("returns empty output for blank input", () => {
    expect(beautifyJson("   ")).toEqual({ output: "" });
  });

  it("formats valid JSON with default indent", () => {
    const result = beautifyJson('{"b":2,"a":1}');
    expect(result.error).toBeUndefined();
    expect(result.output).toContain('"a": 1');
    expect(result.output).toContain('"b": 2');
    expect(result.output).toMatch(/\{\n\s+"b": 2,\n\s+"a": 1\n\}/);
  });

  it("sorts keys when requested", () => {
    const result = beautifyJson('{"b":2,"a":1}', { sortKeys: true });
    expect(result.output).toContain('"a": 1');
    expect(result.output!.indexOf('"a"')).toBeLessThan(result.output!.indexOf('"b"'));
  });

  it("parses JSON with comments when stripComments is enabled", () => {
    const result = beautifyJson('{ "a": 1 } // comment', { stripComments: true });
    expect(result.error).toBeUndefined();
    expect(result.output).toContain('"a": 1');
  });

  it("returns error for invalid JSON", () => {
    const result = beautifyJson("{ invalid");
    expect(result.output).toBe("");
    expect(result.error).toBeTruthy();
  });
});

describe("minifyJson", () => {
  it("minifies valid JSON", () => {
    const result = minifyJson('{\n  "a": 1\n}');
    expect(result.output).toBe('{"a":1}');
  });

  it("returns error for invalid JSON", () => {
    const result = minifyJson("{");
    expect(result.error).toBeTruthy();
  });
});

describe("validateJson", () => {
  it("treats empty input as valid", () => {
    expect(validateJson("")).toEqual({ valid: true });
  });

  it("validates correct JSON", () => {
    expect(validateJson('{"ok":true}')).toEqual({ valid: true });
  });

  it("reports invalid JSON", () => {
    const result = validateJson("{");
    expect(result.valid).toBe(false);
    expect(result.error).toBeTruthy();
  });
});

describe("validateJsonReport", () => {
  it("reports valid JSON with type info", () => {
    const result = validateJsonReport('{"a":1}');
    expect(result.output).toContain("Valid JSON");
    expect(result.output).toContain("object");
  });

  it("returns error for invalid JSON", () => {
    expect(validateJsonReport("{").error).toBeTruthy();
  });
});

describe("compareJson", () => {
  it("detects equal documents", () => {
    const result = compareJson('{"a":1}', '{"a":1}');
    expect(result.output).toContain("equal");
  });

  it("lists differences", () => {
    const result = compareJson('{"a":1}', '{"a":2}');
    expect(result.output).toContain("difference");
    expect(result.output).toContain("a");
  });

  it("requires both inputs", () => {
    expect(compareJson('{"a":1}', "").error).toBeTruthy();
  });
});
