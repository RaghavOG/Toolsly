import crypto from "node:crypto";
import YAML from "yaml";
import { searchTools, tools as registryTools } from "@/features/tools/registry/tools";
import { beautifyJson, minifyJson } from "@/features/tools/logic/json-ops";
import { generatePassword, generateUlid, generateUuid } from "@/features/tools/logic/generators";
import { parseJwt } from "@/features/tools/logic/jwt-decode";
import { getWordStats } from "@/features/tools/logic/text-stats";
import { csvToJson, jsonToCsv } from "@/features/tools/logic/csv-json";
import type { McpRegisteredTool, McpToolCallResult } from "@/lib/mcp/types";

function ok(text: string): McpToolCallResult {
  return { content: [{ type: "text", text }] };
}

function err(message: string): McpToolCallResult {
  return { content: [{ type: "text", text: message }], isError: true };
}

function str(args: Record<string, unknown>, key: string, fallback = ""): string {
  const val = args[key];
  return typeof val === "string" ? val : fallback;
}

function num(args: Record<string, unknown>, key: string, fallback: number): number {
  const val = args[key];
  return typeof val === "number" && Number.isFinite(val) ? val : fallback;
}

function bool(args: Record<string, unknown>, key: string, fallback = false): boolean {
  const val = args[key];
  return typeof val === "boolean" ? val : fallback;
}

export const mcpTools: McpRegisteredTool[] = [
  {
    name: "toolsly_list_tools",
    description:
      "List or search all 70+ developer tools available on Toolsly (toolsly.raghavsingla.tech) by keyword or category.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Optional search query (e.g. 'json', 'jwt', 'hash')" },
        category: { type: "string", description: "Optional category ID filter" },
      },
    },
    handler: (args) => {
      const query = str(args, "query");
      const category = str(args, "category");
      let list = query ? searchTools(query) : registryTools;
      if (category) {
        list = list.filter((t) => t.category === category);
      }
      const summary = list.map((t) => ({
        slug: t.slug,
        name: t.name,
        category: t.category,
        description: t.description,
        url: `https://toolsly.raghavsingla.tech/tools/${t.slug}`,
      }));
      return ok(JSON.stringify({ total: summary.length, tools: summary }, null, 2));
    },
  },
  {
    name: "json_format",
    description: "Format and beautify JSON with configurable indentation, key sorting, and comment stripping.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "JSON string to format" },
        indent: { type: "number", description: "Spaces per indent level (default 2)", default: 2 },
        sortKeys: { type: "boolean", description: "Sort object keys alphabetically", default: false },
        stripComments: { type: "boolean", description: "Strip // and /* */ comments before parsing", default: false },
      },
      required: ["input"],
    },
    handler: (args) => {
      const res = beautifyJson(str(args, "input"), {
        indent: num(args, "indent", 2),
        sortKeys: bool(args, "sortKeys", false),
        stripComments: bool(args, "stripComments", false),
      });
      return res.error ? err(res.error) : ok(res.output);
    },
  },
  {
    name: "json_minify",
    description: "Minify JSON by removing all unnecessary whitespace.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "JSON string to minify" },
      },
      required: ["input"],
    },
    handler: (args) => {
      const res = minifyJson(str(args, "input"));
      return res.error ? err(res.error) : ok(res.output);
    },
  },
  {
    name: "base64_encode",
    description: "Encode a UTF-8 string to Base64.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "Plain text to encode" },
      },
      required: ["input"],
    },
    handler: (args) => ok(Buffer.from(str(args, "input"), "utf8").toString("base64")),
  },
  {
    name: "base64_decode",
    description: "Decode a Base64 string back to UTF-8 text.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "Base64 string to decode" },
      },
      required: ["input"],
    },
    handler: (args) => {
      try {
        return ok(Buffer.from(str(args, "input"), "base64").toString("utf8"));
      } catch {
        return err("Invalid Base64 input.");
      }
    },
  },
  {
    name: "url_encode",
    description: "Percent-encode a URL or query component.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "Text to URL-encode" },
      },
      required: ["input"],
    },
    handler: (args) => ok(encodeURIComponent(str(args, "input"))),
  },
  {
    name: "url_decode",
    description: "Decode a percent-encoded URL or query component.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "URL-encoded text to decode" },
      },
      required: ["input"],
    },
    handler: (args) => {
      try {
        return ok(decodeURIComponent(str(args, "input")));
      } catch {
        return err("Invalid URL-encoded input.");
      }
    },
  },
  {
    name: "jwt_decode",
    description: "Decode a JSON Web Token (JWT) into its header, payload, signature, and time claims without verifying the signature.",
    inputSchema: {
      type: "object",
      properties: {
        token: { type: "string", description: "JWT string (header.payload.signature)" },
      },
      required: ["token"],
    },
    handler: (args) => {
      const res = parseJwt(str(args, "token"));
      if (res.error) return err(res.error);
      if (!res.data) return err("Empty JWT input.");
      return ok(JSON.stringify(res.data, null, 2));
    },
  },
  {
    name: "uuid_generate",
    description: "Generate one or more random v4 UUIDs.",
    inputSchema: {
      type: "object",
      properties: {
        count: { type: "number", description: "Number of UUIDs to generate (1-50, default 1)", default: 1 },
      },
    },
    handler: (args) => {
      const count = Math.min(Math.max(num(args, "count", 1), 1), 50);
      const uuids = Array.from({ length: count }, () => generateUuid());
      return ok(uuids.join("\n"));
    },
  },
  {
    name: "ulid_generate",
    description: "Generate one or more lexicographically sortable ULIDs.",
    inputSchema: {
      type: "object",
      properties: {
        count: { type: "number", description: "Number of ULIDs to generate (1-50, default 1)", default: 1 },
      },
    },
    handler: (args) => {
      const count = Math.min(Math.max(num(args, "count", 1), 1), 50);
      const ulids = Array.from({ length: count }, () => generateUlid());
      return ok(ulids.join("\n"));
    },
  },
  {
    name: "password_generate",
    description: "Generate a cryptographically random password.",
    inputSchema: {
      type: "object",
      properties: {
        length: { type: "number", description: "Password length (default 16, max 128)", default: 16 },
      },
    },
    handler: (args) => {
      const length = Math.min(Math.max(num(args, "length", 16), 4), 128);
      return ok(generatePassword(length));
    },
  },
  {
    name: "hash_generate",
    description: "Compute a cryptographic hash (md5, sha1, sha256, sha384, sha512) of the input text.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "Text to hash" },
        algorithm: {
          type: "string",
          description: "Hash algorithm (default sha256)",
          enum: ["md5", "sha1", "sha256", "sha384", "sha512"],
          default: "sha256",
        },
      },
      required: ["input"],
    },
    handler: (args) => {
      const algo = str(args, "algorithm", "sha256").toLowerCase();
      const allowed = new Set(["md5", "sha1", "sha256", "sha384", "sha512"]);
      if (!allowed.has(algo)) return err(`Unsupported algorithm: ${algo}`);
      const digest = crypto.createHash(algo).update(str(args, "input"), "utf8").digest("hex");
      return ok(digest);
    },
  },
  {
    name: "regex_test",
    description: "Test a regular expression pattern against input text and return all matches.",
    inputSchema: {
      type: "object",
      properties: {
        pattern: { type: "string", description: "Regular expression pattern" },
        flags: { type: "string", description: "Regex flags (default 'g')", default: "g" },
        input: { type: "string", description: "Text to test against" },
      },
      required: ["pattern", "input"],
    },
    handler: (args) => {
      try {
        const regex = new RegExp(str(args, "pattern"), str(args, "flags", "g"));
        const input = str(args, "input");
        const matches = Array.from(input.matchAll(regex)).map((m) => ({
          match: m[0],
          index: m.index,
          groups: m.groups ?? null,
        }));
        return ok(JSON.stringify({ count: matches.length, matches }, null, 2));
      } catch (e) {
        return err(e instanceof Error ? e.message : "Invalid regular expression");
      }
    },
  },
  {
    name: "word_count",
    description: "Count words, characters, sentences, paragraphs, and estimated reading time for text.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "Text to analyze" },
      },
      required: ["input"],
    },
    handler: (args) => ok(JSON.stringify(getWordStats(str(args, "input")), null, 2)),
  },
  {
    name: "csv_to_json",
    description: "Convert CSV text into a JSON array of objects.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "CSV string" },
      },
      required: ["input"],
    },
    handler: (args) => {
      const res = csvToJson(str(args, "input"));
      return res.error ? err(res.error) : ok(res.output);
    },
  },
  {
    name: "json_to_csv",
    description: "Convert a JSON array of objects into CSV format.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "JSON array string" },
      },
      required: ["input"],
    },
    handler: (args) => {
      const res = jsonToCsv(str(args, "input"));
      return res.error ? err(res.error) : ok(res.output);
    },
  },
  {
    name: "yaml_to_json",
    description: "Convert YAML to formatted JSON.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "YAML string" },
      },
      required: ["input"],
    },
    handler: (args) => {
      try {
        const parsed = YAML.parse(str(args, "input"));
        return ok(JSON.stringify(parsed, null, 2));
      } catch (e) {
        return err(e instanceof Error ? e.message : "Invalid YAML");
      }
    },
  },
  {
    name: "json_to_yaml",
    description: "Convert JSON to YAML.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "JSON string" },
      },
      required: ["input"],
    },
    handler: (args) => {
      try {
        const parsed = JSON.parse(str(args, "input"));
        return ok(YAML.stringify(parsed));
      } catch (e) {
        return err(e instanceof Error ? e.message : "Invalid JSON");
      }
    },
  },
  {
    name: "timestamp_convert",
    description: "Convert between Unix timestamps (seconds or milliseconds) and ISO 8601 dates.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "Unix timestamp or ISO date string (omit for current time)" },
      },
    },
    handler: (args) => {
      const raw = str(args, "input").trim();
      const date = !raw
        ? new Date()
        : /^\d+$/.test(raw)
          ? new Date(raw.length <= 10 ? Number(raw) * 1000 : Number(raw))
          : new Date(raw);

      if (Number.isNaN(date.getTime())) {
        return err("Invalid timestamp or date string.");
      }

      return ok(
        JSON.stringify(
          {
            iso: date.toISOString(),
            utc: date.toUTCString(),
            unixSeconds: Math.floor(date.getTime() / 1000),
            unixMilliseconds: date.getTime(),
          },
          null,
          2,
        ),
      );
    },
  },
];

export const mcpToolMap = new Map<string, McpRegisteredTool>(
  mcpTools.map((tool) => [tool.name, tool]),
);
