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

  let depth = 0;
  const lines: string[] = [];
  let buffer = "";

  for (const char of input.replace(/\s+/g, " ")) {
    buffer += char;
    if (char === "{") {
      lines.push("  ".repeat(depth) + buffer.trim());
      buffer = "";
      depth++;
    } else if (char === "}") {
      if (buffer.trim().length > 1) lines.push("  ".repeat(depth) + buffer.slice(0, -1).trim());
      depth = Math.max(0, depth - 1);
      lines.push("  ".repeat(depth) + "}");
      buffer = "";
    } else if (char === ";" && depth > 0) {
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
  const trimmed = input.trim();
  if (!trimmed) return { output: "" };

  try {
    const decimal = Number.parseInt(trimmed, fromBase);
    if (!Number.isFinite(decimal)) throw new Error("Invalid number.");

    const bases: Record<number, string> = {
      2: decimal.toString(2),
      8: decimal.toString(8),
      10: decimal.toString(10),
      16: decimal.toString(16).toUpperCase(),
    };

    return {
      output: [
        `Input (${fromBase}): ${trimmed}`,
        "",
        `Binary:      ${bases[2]}`,
        `Octal:       ${bases[8]}`,
        `Decimal:     ${bases[10]}`,
        `Hexadecimal: ${bases[16]}`,
        "",
        `Selected (${toBase}): ${bases[toBase] ?? decimal.toString(toBase)}`,
      ].join("\n"),
    };
  } catch {
    return { output: "", error: `Invalid input for base ${fromBase}.` };
  }
}
