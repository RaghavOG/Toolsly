import type { TransformResult } from "@/features/tools/logic/transforms";

function getByPath(data: unknown, path: string): unknown[] {
  const trimmed = path.trim();
  if (!trimmed.startsWith("$")) {
    throw new Error("JSONPath must start with $.");
  }

  const segments = trimmed
    .slice(1)
    .replace(/^\./, "")
    .split(/\.(?![^\[]*\])|\[|\]/g)
    .filter(Boolean);

  let current: unknown[] = [data];

  for (const segment of segments) {
    const next: unknown[] = [];
    if (segment === "*") {
      for (const item of current) {
        if (Array.isArray(item)) next.push(...item);
        else if (item && typeof item === "object") next.push(...Object.values(item as object));
      }
    } else if (/^\d+$/.test(segment)) {
      const index = Number(segment);
      for (const item of current) {
        if (Array.isArray(item) && index in item) next.push(item[index]);
      }
    } else {
      for (const item of current) {
        if (item && typeof item === "object" && !Array.isArray(item) && segment in (item as object)) {
          next.push((item as Record<string, unknown>)[segment]);
        }
      }
    }
    current = next;
  }

  return current;
}

export function testJsonPath(jsonInput: string, path: string): TransformResult {
  if (!jsonInput.trim() || !path.trim()) return { output: "" };

  try {
    const data = JSON.parse(jsonInput) as unknown;
    const matches = getByPath(data, path);
    return {
      output: [
        `Path: ${path}`,
        `Matches: ${matches.length}`,
        "",
        JSON.stringify(matches.length === 1 ? matches[0] : matches, null, 2),
      ].join("\n"),
      debug: { message: `${matches.length} match(es)` },
    };
  } catch (error) {
    return {
      output: "",
      error: error instanceof Error ? error.message : "JSONPath evaluation failed.",
    };
  }
}

function schemaForValue(value: unknown): Record<string, unknown> {
  if (value === null) return { type: "null" };
  if (Array.isArray(value)) {
    if (value.length === 0) return { type: "array", items: {} };
    const itemSchemas = [...new Set(value.map((v) => JSON.stringify(schemaForValue(v))))].map((s) =>
      JSON.parse(s) as Record<string, unknown>,
    );
    return {
      type: "array",
      items: itemSchemas.length === 1 ? itemSchemas[0] : { anyOf: itemSchemas },
    };
  }
  switch (typeof value) {
    case "string":
      return { type: "string" };
    case "number":
      return Number.isInteger(value) ? { type: "integer" } : { type: "number" };
    case "boolean":
      return { type: "boolean" };
    case "object": {
      const record = value as Record<string, unknown>;
      return {
        type: "object",
        properties: Object.fromEntries(Object.entries(record).map(([k, v]) => [k, schemaForValue(v)])),
        required: Object.keys(record),
      };
    }
    default:
      return {};
  }
}

export function jsonToJsonSchema(input: string, title = "Root"): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    const parsed = JSON.parse(input) as unknown;
    const schema = {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title,
      ...schemaForValue(parsed),
    };
    return { output: JSON.stringify(schema, null, 2), debug: { message: "Generated JSON Schema" } };
  } catch {
    return { output: "", error: "Invalid JSON input." };
  }
}
