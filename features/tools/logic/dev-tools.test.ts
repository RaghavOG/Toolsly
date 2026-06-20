import { describe, expect, it } from "vitest";
import { hashBcrypt, verifyBcrypt } from "@/features/tools/logic/bcrypt";
import { testJsonPath, jsonToJsonSchema } from "@/features/tools/logic/jsonpath";
import { validateJsonSchema } from "@/features/tools/logic/json-schema";
import { fetchToCurl, parseHttpHeaders, curlToFetch } from "@/features/tools/logic/network-tools";
import { formatYaml } from "@/features/tools/logic/yaml-ops";

describe("dev-tools batch", () => {
  it("converts fetch to curl", () => {
    const result = fetchToCurl('await fetch("https://api.test.com/data")');
    expect(result.output).toContain("curl");
    expect(result.output).toContain("https://api.test.com/data");
  });

  it("converts curl to fetch", () => {
    const result = curlToFetch('curl -X GET "https://api.test.com/users" -H "Authorization: Bearer token"');
    expect(result.output).toContain("fetch");
    expect(result.output).toContain("https://api.test.com/users");
  });

  it("parses http headers", () => {
    const result = parseHttpHeaders("Content-Type: application/json\nX-Test: 1");
    expect(result.output).toContain("Content-Type");
  });

  it("queries jsonpath", () => {
    const result = testJsonPath('{"name":"Toolsly","tags":["a","b"]}', "$.name");
    expect(result.output).toContain("Toolsly");
  });

  it("generates json schema", () => {
    const result = jsonToJsonSchema('{"id":1,"active":true}');
    expect(result.output).toContain('"type": "object"');
  });

  it("validates json schema", () => {
    const schema = '{"type":"object","properties":{"name":{"type":"string"}},"required":["name"]}';
    const valid = validateJsonSchema('{"name":"ok"}', schema);
    expect(valid.output).toContain("Valid");
  });

  it("formats yaml", () => {
    expect(formatYaml("name: test", "format").output).toContain("name: test");
  });

  it("hashes and verifies bcrypt", async () => {
    const hashed = await hashBcrypt("secret123", 4);
    expect(hashed.output).toContain("$2");
    const hashLine = hashed.output.match(/\$2[aby]?\$\d+\$.+/)?.[0];
    expect(hashLine).toBeTruthy();
    const verified = await verifyBcrypt("secret123", hashLine!);
    expect(verified.output).toContain("Match");
  });
});
