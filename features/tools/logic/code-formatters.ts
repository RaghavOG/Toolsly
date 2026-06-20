import type { TransformResult } from "@/features/tools/logic/transforms";

export function formatCss(input: string): TransformResult {
  if (!input.trim()) return { output: "" };

  let formatted = input.replace(/\s*{\s*/g, " {\n  ").replace(/\s*}\s*/g, "\n}\n");
  formatted = formatted.replace(/\s*;\s*/g, ";\n  ").replace(/\s*:\s*/g, ": ");
  formatted = formatted.replace(/\n\s*\n/g, "\n").trim();
  return { output: formatted };
}

export function formatJavaScript(input: string): TransformResult {
  if (!input.trim()) return { output: "" };

  const tokens: string[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch;
      let j = i + 1;
      while (j < input.length) {
        if (input[j] === "\\") {
          j += 2;
          continue;
        }
        if (input[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      tokens.push(input.slice(i, j));
      i = j;
      continue;
    }
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    tokens.push(ch);
    i++;
  }

  let depth = 0;
  const lines: string[] = [];
  let buffer = "";

  for (const token of tokens) {
    buffer += token;
    if (token === "{") {
      lines.push("  ".repeat(depth) + buffer.trim());
      buffer = "";
      depth++;
    } else if (token === "}") {
      if (buffer.length > 1) lines.push("  ".repeat(depth) + buffer.slice(0, -1).trim());
      depth = Math.max(0, depth - 1);
      lines.push("  ".repeat(depth) + "}");
      buffer = "";
    } else if (token === ";" && depth > 0) {
      lines.push("  ".repeat(depth) + buffer.trim());
      buffer = "";
    }
  }

  if (buffer.trim()) lines.push("  ".repeat(depth) + buffer.trim());
  return { output: lines.join("\n") };
}

export function escapeJavaScriptString(input: string): TransformResult {
  if (!input) return { output: "" };
  const escaped = JSON.stringify(input);
  return { output: escaped };
}

export function unescapeJavaScriptString(input: string): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    return { output: JSON.parse(input.startsWith('"') ? input : `"${input}"`) as string };
  } catch {
    try {
      return { output: JSON.parse(`"${input.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`) as string };
    } catch {
      return { output: "", error: "Could not unescape string." };
    }
  }
}

export function convertNumberBase(input: string, fromBase: number, toBase: number): TransformResult {
  const parsed = parseNumberBases(input, fromBase);
  if (!parsed) return { output: "", error: "Invalid number for selected base." };
  if (!input.trim()) return { output: "" };

  return {
    output: [
      `Input (${fromBase}): ${input.trim()}`,
      "",
      `Binary:      ${parsed[2]}`,
      `Octal:       ${parsed[8]}`,
      `Decimal:     ${parsed[10]}`,
      `Hexadecimal: ${parsed[16]}`,
      "",
      `Selected (${toBase}): ${parsed[toBase as 2 | 8 | 10 | 16] ?? String(parsed[10])}`,
    ].join("\n"),
  };
}

export function parseNumberBases(input: string, fromBase: number): Record<2 | 8 | 10 | 16, string> | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    const decimal = Number.parseInt(trimmed, fromBase);
    if (!Number.isFinite(decimal)) return null;
    return {
      2: decimal.toString(2),
      8: decimal.toString(8),
      10: decimal.toString(10),
      16: decimal.toString(16).toUpperCase(),
    };
  } catch {
    return null;
  }
}
