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

function parseJsonErrorPosition(message: string, input: string): { line: number; column: number } | null {
  const posMatch = message.match(/position (\d+)/i);
  if (!posMatch) return null;
  const position = Number(posMatch[1]);
  let line = 1;
  let column = 1;
  for (let i = 0; i < position && i < input.length; i++) {
    if (input[i] === "\n") {
      line++;
      column = 1;
    } else {
      column++;
    }
  }
  return { line, column };
}

export function validateJsonReport(
  input: string,
  options: Pick<JsonFormatOptions, "stripComments"> = {},
): TransformResult {
  if (!input.trim()) return { output: "" };

  const result = validateJson(input, options);
  if (result.valid) {
    let parsed: unknown;
    try {
      parsed = parseJsonInput(input, options);
    } catch {
      parsed = null;
    }

    const type =
      parsed === null
        ? "null"
        : Array.isArray(parsed)
          ? `array (${parsed.length} items)`
          : typeof parsed === "object"
            ? `object (${Object.keys(parsed as object).length} keys)`
            : typeof parsed;

    const size = new Blob([input]).size;
    return {
      output: [
        "✓ Valid JSON",
        "",
        `Type: ${type}`,
        `Size: ${size} bytes`,
        "",
        "Syntax check passed.",
      ].join("\n"),
      debug: { message: "Valid JSON", details: [`Type: ${type}`, `Size: ${size} bytes`] },
    };
  }

  const errorMessage = result.error ?? "Invalid JSON";
  const position = parseJsonErrorPosition(errorMessage, input);
  const lines = input.split(/\r?\n/);
  const problemLine = position ? lines[position.line - 1] ?? "" : "";

  return {
    output: "",
    error: position
      ? `Invalid JSON at line ${position.line}, column ${position.column}`
      : errorMessage,
    debug: {
      message: "Validation failed",
      line: position?.line,
      column: position?.column,
      details: position
        ? [
            `Line ${position.line}: ${problemLine}`,
            " ".repeat(position.column + `Line ${position.line}: `.length - 1) + "^",
            errorMessage,
          ]
        : [errorMessage],
    },
  };
}

type JsonDiffLine = {
  path: string;
  kind: "added" | "removed" | "changed";
  left?: string;
  right?: string;
};

function formatValue(value: unknown): string {
  if (value === undefined) return "undefined";
  return JSON.stringify(value);
}

function collectJsonDiffs(left: unknown, right: unknown, path = ""): JsonDiffLine[] {
  if (Object.is(left, right)) return [];

  if (Array.isArray(left) && Array.isArray(right)) {
    const diffs: JsonDiffLine[] = [];
    const max = Math.max(left.length, right.length);
    for (let i = 0; i < max; i++) {
      const nextPath = `${path}[${i}]`;
      if (i >= left.length) {
        diffs.push({ path: nextPath, kind: "added", right: formatValue(right[i]) });
      } else if (i >= right.length) {
        diffs.push({ path: nextPath, kind: "removed", left: formatValue(left[i]) });
      } else {
        diffs.push(...collectJsonDiffs(left[i], right[i], nextPath));
      }
    }
    return diffs;
  }

  const leftIsObj = left !== null && typeof left === "object" && !Array.isArray(left);
  const rightIsObj = right !== null && typeof right === "object" && !Array.isArray(right);

  if (!leftIsObj || !rightIsObj) {
    return [{ path: path || "(root)", kind: "changed", left: formatValue(left), right: formatValue(right) }];
  }

  const diffs: JsonDiffLine[] = [];
  const leftRecord = left as Record<string, unknown>;
  const rightRecord = right as Record<string, unknown>;
  const keys = new Set([...Object.keys(leftRecord), ...Object.keys(rightRecord)]);

  for (const key of [...keys].sort()) {
    const nextPath = path ? `${path}.${key}` : key;
    const hasLeft = key in leftRecord;
    const hasRight = key in rightRecord;

    if (hasLeft && !hasRight) {
      diffs.push({ path: nextPath, kind: "removed", left: formatValue(leftRecord[key]) });
      continue;
    }
    if (!hasLeft && hasRight) {
      diffs.push({ path: nextPath, kind: "added", right: formatValue(rightRecord[key]) });
      continue;
    }
    diffs.push(...collectJsonDiffs(leftRecord[key], rightRecord[key], nextPath));
  }

  return diffs;
}

export function compareJson(
  leftInput: string,
  rightInput: string,
  options: Pick<JsonFormatOptions, "stripComments" | "sortKeys"> = {},
): TransformResult {
  if (!leftInput.trim() && !rightInput.trim()) return { output: "" };
  if (!leftInput.trim() || !rightInput.trim()) {
    return { output: "", error: "Provide JSON in both panels to compare." };
  }

  try {
    let left = parseJsonInput(leftInput, options);
    let right = parseJsonInput(rightInput, options);
    if (options.sortKeys) {
      left = sortJsonKeys(left);
      right = sortJsonKeys(right);
    }
    const diffs = collectJsonDiffs(left, right);

    if (diffs.length === 0) {
      return {
        output: "✓ Documents are equal\n\nNo differences found.",
        debug: { message: "Equal", details: ["0 differences"] },
      };
    }

    const lines = diffs.map((diff) => {
      if (diff.kind === "added") return `+ ${diff.path}: ${diff.right}`;
      if (diff.kind === "removed") return `- ${diff.path}: ${diff.left}`;
      return `~ ${diff.path}:\n    left:  ${diff.left}\n    right: ${diff.right}`;
    });

    return {
      output: [`Found ${diffs.length} difference(s):`, "", ...lines].join("\n"),
      debug: {
        message: `${diffs.length} difference(s)`,
        details: diffs.slice(0, 20).map((d) => `${d.kind} ${d.path}`),
      },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON";
    return { output: "", error: message };
  }
}
