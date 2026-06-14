import { beautifyJson } from "@/features/tools/logic/json-ops";

export type TransformResult = {
  output: string;
  error?: string;
  debug?: DebugInfo;
};

export type DebugInfo = {
  line?: number;
  column?: number;
  message: string;
  details?: string[];
};

export function formatJson(input: string, debug = false): TransformResult {
  if (!input.trim()) return { output: "" };

  const result = beautifyJson(input);
  if (!result.error) return result;

  const message = result.error;
  if (!debug) {
    return { output: "", error: "Invalid JSON input." };
  }

  const posMatch = message.match(/position (\d+)/i);
  const position = posMatch ? Number(posMatch[1]) : 0;
  const { line, column } = positionToLineColumn(input, position);
  const lines = input.split(/\r?\n/);
  const problemLine = lines[line - 1] ?? "";
  return {
    output: "",
    error: `JSON error at line ${line}, column ${column}`,
    debug: {
      line,
      column,
      message,
      details: [
        `Line ${line}: ${problemLine}`,
        " ".repeat(column + `Line ${line}: `.length - 1) + "^",
        message,
      ],
    },
  };
}

function positionToLineColumn(text: string, position: number): { line: number; column: number } {
  let line = 1;
  let column = 1;
  for (let i = 0; i < position && i < text.length; i++) {
    if (text[i] === "\n") {
      line++;
      column = 1;
    } else {
      column++;
    }
  }
  return { line, column };
}

export function decodeJwt(input: string): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    const parts = input.trim().split(".");
    if (parts.length !== 3) return { output: "", error: "Invalid JWT format." };

    const decodePart = (part: string) => {
      const padded = part.replace(/-/g, "+").replace(/_/g, "/");
      const json = atob(padded.padEnd(padded.length + ((4 - (padded.length % 4)) % 4), "="));
      return JSON.parse(json) as Record<string, unknown>;
    };

    const header = decodePart(parts[0]);
    const payload = decodePart(parts[1]);

    const explainLines: string[] = [];
    if (payload.exp) {
      explainLines.push(`Expires: ${new Date(Number(payload.exp) * 1000).toISOString()}`);
    }
    if (payload.iat) {
      explainLines.push(`Issued: ${new Date(Number(payload.iat) * 1000).toISOString()}`);
    }
    if (payload.sub) explainLines.push(`Subject: ${payload.sub}`);
    if (payload.iss) explainLines.push(`Issuer: ${payload.iss}`);

    return {
      output: [
        "=== HEADER ===",
        JSON.stringify(header, null, 2),
        "",
        "=== PAYLOAD ===",
        JSON.stringify(payload, null, 2),
        "",
        "=== SIGNATURE ===",
        parts[2],
        explainLines.length ? `\n=== QUICK READ ===\n${explainLines.join("\n")}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      debug: explainLines.length
        ? { message: "JWT payload summary", details: explainLines }
        : undefined,
    };
  } catch {
    return { output: "", error: "Failed to decode JWT." };
  }
}

export function testRegex(pattern: string, text: string, debug = false): TransformResult {
  if (!pattern.trim()) return { output: "Enter a regex pattern." };
  try {
    const regex = new RegExp(pattern, "g");
    const matches = [...text.matchAll(regex)];
    if (matches.length === 0) return { output: "No matches found." };

    const lines = matches.map((match, index) => {
      const base = `#${index + 1}: "${match[0]}" at index ${match.index ?? 0}`;
      if (!debug || match.length <= 1) return base;
      const groups = match
        .slice(1)
        .map((g, gi) => `   Group ${gi + 1}: "${g ?? ""}"`)
        .join("\n");
      return groups ? `${base}\n${groups}` : base;
    });

    return {
      output: lines.join("\n\n"),
      debug: debug
        ? {
            message: `${matches.length} match(es)`,
            details: matches.flatMap((m, i) =>
              m.slice(1).map((g, gi) => `Match ${i + 1}, group ${gi + 1}: ${g ?? "(empty)"}`),
            ),
          }
        : undefined,
    };
  } catch (error) {
    return {
      output: "",
      error: "Invalid regular expression.",
      debug: debug
        ? { message: error instanceof Error ? error.message : "Invalid pattern" }
        : undefined,
    };
  }
}

export function parseCsv(input: string): TransformResult {
  if (!input.trim()) return { output: "" };
  const lines = input.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return { output: "", error: "Empty CSV." };

  const rows = lines.map((line) => {
    const cells: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        cells.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  });

  const colWidths = rows[0].map((_, col) =>
    Math.max(...rows.map((row) => (row[col] ?? "").length), 3),
  );

  const formatRow = (row: string[]) =>
    row.map((cell, i) => (cell ?? "").padEnd(colWidths[i])).join(" | ");

  const header = formatRow(rows[0]);
  const separator = colWidths.map((w) => "-".repeat(w)).join("-+-");
  const body = rows.slice(1).map(formatRow).join("\n");

  return {
    output: [header, separator, body].filter(Boolean).join("\n"),
    debug: {
      message: "CSV summary",
      details: [`${rows.length} rows`, `${rows[0].length} columns`],
    },
  };
}

export function transformBase64(
  input: string,
  mode: "encode" | "decode",
): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    return { output: mode === "encode" ? btoa(input) : atob(input) };
  } catch {
    return { output: "", error: `Failed to ${mode} input.` };
  }
}

export function parseUrl(input: string): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    const url = new URL(input.trim());
    const params = [...url.searchParams.entries()].map(([k, v]) => `  ${k}: ${v}`);
    const fieldExplanations = [
      `protocol — scheme (${url.protocol})`,
      `host — hostname + port (${url.host})`,
      `pathname — resource path (${url.pathname})`,
      url.search ? `search — query string (${url.search})` : null,
      url.hash ? `hash — fragment (${url.hash})` : null,
    ].filter(Boolean) as string[];

    return {
      output: [
        `Protocol: ${url.protocol}`,
        `Host: ${url.host}`,
        `Path: ${url.pathname}`,
        `Query: ${url.search || "(none)"}`,
        params.length ? `Params:\n${params.join("\n")}` : "",
        `Hash: ${url.hash || "(none)"}`,
      ]
        .filter(Boolean)
        .join("\n"),
      debug: { message: "URL field guide", details: fieldExplanations },
    };
  } catch {
    return { output: "", error: "Invalid URL." };
  }
}

export function transformUrl(input: string, mode: "encode" | "decode"): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    return { output: mode === "encode" ? encodeURIComponent(input) : decodeURIComponent(input) };
  } catch {
    return { output: "", error: `Failed to ${mode} URL component.` };
  }
}

export function countWords(input: string): TransformResult {
  const trimmed = input.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const lines = input ? input.split(/\r?\n/).length : 0;
  const charsNoSpaces = input.replace(/\s/g, "").length;
  const readingMinutes = words > 0 ? Math.max(1, Math.ceil(words / 200)) : 0;

  return {
    output: [
      `Words: ${words}`,
      `Characters: ${input.length}`,
      `Characters (no spaces): ${charsNoSpaces}`,
      `Lines: ${lines}`,
      `Reading time: ~${readingMinutes} min`,
    ].join("\n"),
  };
}

export function isFullUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function explainRegexLocally(pattern: string): string {
  const parts: string[] = [];
  if (pattern.includes("^")) parts.push("^ anchors to start of string");
  if (pattern.includes("$")) parts.push("$ anchors to end of string");
  if (pattern.includes("\\d")) parts.push("\\d matches any digit");
  if (pattern.includes("\\w")) parts.push("\\w matches word characters");
  if (pattern.includes("+")) parts.push("+ means one or more of the preceding");
  if (pattern.includes("*")) parts.push("* means zero or more of the preceding");
  if (pattern.includes("?")) parts.push("? means optional (0 or 1)");
  if (pattern.includes("(")) parts.push("() defines a capture group");
  return parts.length ? parts.join("\n") : "Pattern matches literal text or use AI for full explanation.";
}
