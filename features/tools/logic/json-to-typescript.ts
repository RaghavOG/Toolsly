import type { TransformResult } from "@/features/tools/logic/transforms";

function tsType(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) {
    if (value.length === 0) return "unknown[]";
    const types = [...new Set(value.map((item) => tsType(item)))];
    return types.length === 1 ? `${types[0]}[]` : `(${types.join(" | ")})[]`;
  }
  switch (typeof value) {
    case "string":
      return "string";
    case "number":
      return Number.isInteger(value) ? "number" : "number";
    case "boolean":
      return "boolean";
    case "object": {
      const record = value as Record<string, unknown>;
      const lines = Object.entries(record).map(([k, v]) => {
        const safe = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : `"${k}"`;
        return `  ${safe}: ${tsType(v)};`;
      });
      return `{\n${lines.join("\n")}\n}`;
    }
    default:
      return "unknown";
  }
}

function toPascalCase(input: string): string {
  return input
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
}

export function jsonToTypeScript(input: string, rootName = "Root"): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    const parsed = JSON.parse(input) as unknown;
    const body = tsType(parsed);
    const isObject = body.startsWith("{");
    const output = isObject
      ? `export type ${rootName} = ${body};`
      : `export type ${rootName} = ${body};`;
    return { output, debug: { message: "Generated TypeScript type" } };
  } catch {
    return { output: "", error: "Invalid JSON input." };
  }
}
