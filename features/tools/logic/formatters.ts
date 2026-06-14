import type { TransformResult } from "@/features/tools/logic/transforms";

const SQL_KEYWORDS =
  /\b(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AND|OR|NOT|IN|IS|NULL|AS|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|DROP|ALTER|ADD|PRIMARY|KEY|FOREIGN|REFERENCES|UNION|ALL|DISTINCT|CASE|WHEN|THEN|ELSE|END|EXISTS|BETWEEN|LIKE|ASC|DESC)\b/gi;

export function formatSql(input: string): TransformResult {
  if (!input.trim()) return { output: "" };
  let formatted = input.replace(/\s+/g, " ").trim();
  formatted = formatted.replace(SQL_KEYWORDS, (kw) => kw.toUpperCase());
  for (const kw of ["SELECT", "FROM", "WHERE", "JOIN", "ORDER BY", "GROUP BY", "HAVING", "LIMIT", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM"]) {
    formatted = formatted.replace(new RegExp(`\\b${kw}\\b`, "g"), `\n${kw}`);
  }
  return { output: formatted.trim() };
}

export function formatHtml(input: string): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    const tokens = input.replace(/>\s+</g, "><").split(/(<[^>]+>)/g).filter(Boolean);
    let depth = 0;
    const lines: string[] = [];
    for (const token of tokens) {
      const trimmed = token.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith("</")) depth = Math.max(0, depth - 1);
      lines.push("  ".repeat(depth) + trimmed);
      if (trimmed.startsWith("<") && !trimmed.startsWith("</") && !trimmed.endsWith("/>") && !trimmed.includes("</")) {
        const tag = trimmed.match(/^<([a-zA-Z0-9-]+)/)?.[1];
        if (tag && !["br", "hr", "img", "input", "meta", "link"].includes(tag.toLowerCase())) {
          depth++;
        }
      }
    }
    return { output: lines.join("\n") };
  } catch {
    return { output: "", error: "Failed to format HTML." };
  }
}

export function formatXml(input: string): TransformResult {
  if (!input.trim()) return { output: "" };
  if (typeof DOMParser === "undefined") {
    return formatHtml(input.replace(/></g, ">\n<"));
  }
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(input, "application/xml");
    if (doc.querySelector("parsererror")) {
      return { output: "", error: "Invalid XML." };
    }
    const serializer = new XMLSerializer();
    const raw = serializer.serializeToString(doc);
    return formatHtml(raw.replace(/></g, ">\n<"));
  } catch {
    return formatHtml(input);
  }
}

export function minifyHtml(input: string): TransformResult {
  if (!input.trim()) return { output: "" };
  return { output: input.replace(/\s+/g, " ").replace(/>\s+</g, "><").trim() };
}
