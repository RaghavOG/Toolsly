import { describe, expect, it } from "vitest";
import {
  escapeJavaScriptString,
  formatCss,
  formatJavaScript,
  unescapeJavaScriptString,
} from "@/features/tools/logic/code-formatters";
import { formatHtml } from "@/features/tools/logic/formatters";

describe("code-formatters", () => {
  it("formats css with line breaks", () => {
    const result = formatCss(".card{padding:1rem;color:#fff}");
    expect(result.output).toContain("{\n");
    expect(result.output).toContain("padding: 1rem");
  });

  it("preserves template literals when formatting javascript", () => {
    const source = "function greet(name){return `Hello, ${name}!`;}";
    const result = formatJavaScript(source);
    expect(result.output).toContain("`Hello, ${name}!`");
    expect(result.output).not.toContain("Hello, !");
  });

  it("escapes and unescapes javascript strings", () => {
    const escaped = escapeJavaScriptString('Hello "world"\n');
    expect(escaped.output).toContain("\\n");
    const restored = unescapeJavaScriptString(escaped.output);
    expect(restored.output).toBe('Hello "world"\n');
  });
});

describe("formatters", () => {
  it("formats html with indentation", () => {
    const result = formatHtml("<div><p>Toolsly</p></div>");
    expect(result.output).toContain("<div>");
    expect(result.output).toContain("  <p>");
  });
});
