import type { TransformResult } from "@/features/tools/logic/transforms";

type JsonSchema = Record<string, unknown>;

const TS_TO_JSON: Record<string, JsonSchema> = {
  string: { type: "string" },
  number: { type: "number" },
  boolean: { type: "boolean" },
  any: {},
  unknown: {},
  null: { type: "null" },
  void: { type: "null" },
  Date: { type: "string", format: "date-time" },
};

function parseType(typeStr: string): JsonSchema {
  const trimmed = typeStr.trim().replace(/;$/, "");
  if (TS_TO_JSON[trimmed]) return { ...TS_TO_JSON[trimmed] };

  if (trimmed.endsWith("[]")) {
    return { type: "array", items: parseType(trimmed.slice(0, -2)) };
  }

  if (trimmed.includes("|")) {
    const parts = trimmed.split("|").map((p) => p.trim().replace(/['"]/g, ""));
    const schemas = parts.map((p) => (p === "null" ? { type: "null" } : parseType(p)));
    return schemas.length === 1 ? schemas[0] : { anyOf: schemas };
  }

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return parseInlineObject(trimmed);
  }

  if (trimmed.startsWith("Record<")) {
    const inner = trimmed.match(/Record<[^,]+,\s*(.+)>/)?.[1];
    return { type: "object", additionalProperties: inner ? parseType(inner) : true };
  }

  return { $ref: `#/definitions/${trimmed}` };
}

function parseInlineObject(body: string): JsonSchema {
  const inner = body.slice(1, -1).trim();
  if (!inner) return { type: "object", properties: {} };
  const properties: Record<string, JsonSchema> = {};
  const required: string[] = [];
  const fields = inner.split(/;\s*/).filter(Boolean);
  for (const field of fields) {
    const match = field.match(/^(\w+)(\?)?:\s*(.+)$/);
    if (!match) continue;
    const [, name, optional, type] = match;
    properties[name] = parseType(type);
    if (!optional) required.push(name);
  }
  return { type: "object", properties, ...(required.length ? { required } : {}) };
}

function parseInterface(block: string): { name: string; schema: JsonSchema } | null {
  const match = block.match(/(?:export\s+)?interface\s+(\w+)\s*\{([\s\S]*?)\}/);
  if (!match) return null;
  const [, name, body] = match;
  const properties: Record<string, JsonSchema> = {};
  const required: string[] = [];
  const lines = body.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("//"));
  for (const line of lines) {
    const field = line.replace(/,$/, "").match(/^(\w+)(\?)?:\s*(.+)$/);
    if (!field) continue;
    const [, key, optional, type] = field;
    properties[key] = parseType(type);
    if (!optional) required.push(key);
  }
  return {
    name,
    schema: { type: "object", properties, ...(required.length ? { required } : {}) },
  };
}

export function typescriptToJsonSchema(input: string): TransformResult {
  if (!input.trim()) return { output: "" };

  const definitions: Record<string, JsonSchema> = {};
  const ifaceRegex = /(?:export\s+)?interface\s+\w+\s*\{[\s\S]*?\}/g;
  const interfaces = input.match(ifaceRegex) ?? [];
  let rootName = "Root";

  for (const block of interfaces) {
    const parsed = parseInterface(block);
    if (parsed) {
      definitions[parsed.name] = parsed.schema;
      if (rootName === "Root") rootName = parsed.name;
    }
  }

  const typeAlias = input.match(/(?:export\s+)?type\s+(\w+)\s*=\s*([\s\S]+);/);
  if (typeAlias) {
    rootName = typeAlias[1];
    definitions[rootName] = parseType(typeAlias[2]);
  }

  if (Object.keys(definitions).length === 0) {
    return { output: "", error: "No interface or type alias found. Paste TypeScript definitions." };
  }

  const schema = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    ...definitions[rootName],
    ...(Object.keys(definitions).length > 1 ? { definitions } : {}),
  };

  return { output: JSON.stringify(schema, null, 2), debug: { message: `Generated schema for ${rootName}` } };
}
