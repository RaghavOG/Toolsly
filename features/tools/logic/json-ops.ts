import type { TransformResult } from "@/features/tools/logic/transforms";

export type JsonFormatOptions = {
  indent?: number;
  sortKeys?: boolean;
  stripComments?: boolean;
};

export function stripJsonComments(input: string): string {
  return input.replace(/\\"|"(?:\\"|[^"])*"|(\/\/.*|\/\*[\s\S]*?\*\/)/g, (match, comment) => {
    if (comment) return "";
    return match;
  });
}

export function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonKeys);
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return Object.keys(record)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortJsonKeys(record[key]);
        return acc;
      }, {});
  }
  return value;
}

export function parseJsonInput(input: string, options: JsonFormatOptions = {}): unknown {
  const source = options.stripComments ? stripJsonComments(input) : input;
  return JSON.parse(source.trim());
}

export function beautifyJson(input: string, options: JsonFormatOptions = {}): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    let parsed = parseJsonInput(input, options);
    if (options.sortKeys) parsed = sortJsonKeys(parsed);
    const indent = options.indent ?? 2;
    return { output: JSON.stringify(parsed, null, indent) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON";
    return { output: "", error: message };
  }
}

export function minifyJson(input: string, options: Pick<JsonFormatOptions, "stripComments"> = {}): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    const parsed = parseJsonInput(input, options);
    return { output: JSON.stringify(parsed) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON";
    return { output: "", error: message };
  }
}

export function validateJson(input: string, options: Pick<JsonFormatOptions, "stripComments"> = {}) {
  if (!input.trim()) return { valid: true as const };
  try {
    parseJsonInput(input, options);
    return { valid: true as const };
  } catch (error) {
    return {
      valid: false as const,
      error: error instanceof Error ? error.message : "Invalid JSON",
    };
  }
}
