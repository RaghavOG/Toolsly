import type { TransformResult } from "@/features/tools/logic/transforms";

function parseCsvRows(input: string): string[][] {
  const lines = input.trim().split(/\r?\n/).filter(Boolean);
  return lines.map((line) => {
    const cells: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        cells.push(current);
        current = "";
      } else {
        current += ch;
      }
    }
    cells.push(current);
    return cells;
  });
}

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export function csvToJson(input: string): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    const rows = parseCsvRows(input);
    if (rows.length === 0) return { output: "", error: "Empty CSV." };

    const [headers, ...dataRows] = rows;
    const objects = dataRows.map((row) =>
      Object.fromEntries(headers.map((header, i) => [header.trim(), row[i] ?? ""])),
    );

    return {
      output: JSON.stringify(objects, null, 2),
      debug: { message: "CSV → JSON", details: [`${objects.length} records`, `${headers.length} fields`] },
    };
  } catch {
    return { output: "", error: "Failed to convert CSV to JSON." };
  }
}

export function jsonToCsv(input: string): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    const parsed = JSON.parse(input) as unknown;
    const rows = Array.isArray(parsed) ? parsed : [parsed];
    if (rows.length === 0) return { output: "", error: "JSON array is empty." };
    if (typeof rows[0] !== "object" || rows[0] === null) {
      return { output: "", error: "JSON must be an object or array of objects." };
    }

    const headers = [...new Set(rows.flatMap((row) => Object.keys(row as object)))];
    const lines = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((row) =>
        headers.map((header) => escapeCsvCell((row as Record<string, unknown>)[header])).join(","),
      ),
    ];

    return {
      output: lines.join("\n"),
      debug: { message: "JSON → CSV", details: [`${rows.length} rows`, `${headers.length} columns`] },
    };
  } catch {
    return { output: "", error: "Invalid JSON input." };
  }
}
