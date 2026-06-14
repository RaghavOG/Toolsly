import { describe, expect, it } from "vitest";
import {
  convertCase,
  generateLorem,
  generateSlug,
  transformHtmlEntity,
} from "@/features/tools/logic/text-transforms";

describe("convertCase", () => {
  it("converts to lower and upper case", () => {
    expect(convertCase("Hello World", "lower").output).toBe("hello world");
    expect(convertCase("Hello World", "upper").output).toBe("HELLO WORLD");
  });

  it("converts to camelCase and snake_case", () => {
    expect(convertCase("hello world", "camel").output).toBe("helloWorld");
    expect(convertCase("Hello World", "snake").output).toBe("hello_world");
    expect(convertCase("Hello World", "kebab").output).toBe("hello-world");
  });
});

describe("transformHtmlEntity", () => {
  it("encodes special characters", () => {
    expect(transformHtmlEntity('<a>&"</a>', "encode").output).toBe("&lt;a&gt;&amp;&quot;&lt;/a&gt;");
  });

  it("decodes entities", () => {
    expect(transformHtmlEntity("&lt;div&gt;", "decode").output).toBe("<div>");
  });
});

describe("generateSlug", () => {
  it("creates url-friendly slugs", () => {
    expect(generateSlug("Toolsly Developer Utility!").output).toBe("toolsly-developer-utility");
  });
});

describe("generateLorem", () => {
  it("generates requested paragraph count", () => {
    const result = generateLorem(2);
    expect(result.output.split("\n\n")).toHaveLength(2);
  });
});
