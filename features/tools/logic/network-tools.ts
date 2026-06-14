import type { TransformResult } from "@/features/tools/logic/transforms";

export function buildQueryParams(input: string): TransformResult {
  if (!input.trim()) return { output: "" };

  const lines = input.trim().split(/\r?\n/).filter(Boolean);
  const params = new URLSearchParams();

  for (const line of lines) {
    const eq = line.indexOf("=");
    if (eq === -1) {
      params.append(line.trim(), "");
    } else {
      params.append(line.slice(0, eq).trim(), line.slice(eq + 1).trim());
    }
  }

  const query = params.toString();
  return {
    output: [query, "", "Decoded:", ...[...params.entries()].map(([k, v]) => `  ${k} = ${v}`)].join("\n"),
    debug: { message: `${params.size} parameter(s)` },
  };
}

export function buildUtmUrl(input: string, utm: { source: string; medium: string; campaign: string; term?: string; content?: string }): TransformResult {
  if (!input.trim()) return { output: "" };
  try {
    const url = new URL(input.trim());
    url.searchParams.set("utm_source", utm.source);
    url.searchParams.set("utm_medium", utm.medium);
    url.searchParams.set("utm_campaign", utm.campaign);
    if (utm.term) url.searchParams.set("utm_term", utm.term);
    if (utm.content) url.searchParams.set("utm_content", utm.content);
    return { output: url.toString() };
  } catch {
    return { output: "", error: "Invalid base URL." };
  }
}

export function curlToFetch(input: string): TransformResult {
  if (!input.trim()) return { output: "" };

  const trimmed = input.trim().replace(/^curl\s+/i, "");
  let url = "";
  const method = trimmed.match(/-X\s+(\w+)/i)?.[1]?.toUpperCase() ?? "GET";
  const urlMatch = trimmed.match(/"(https?:\/\/[^"]+)"|'(https?:\/\/[^']+)'|(https?:\/\/[^\s]+)/);
  url = urlMatch?.[1] ?? urlMatch?.[2] ?? urlMatch?.[3] ?? "";

  if (!url) return { output: "", error: "Could not extract URL from cURL command." };

  const headers: string[] = [];
  const headerRegex = /-H\s+["']([^"']+)["']/gi;
  let hm;
  while ((hm = headerRegex.exec(trimmed)) !== null) {
    headers.push(hm[1]);
  }

  const dataMatch = trimmed.match(/(?:-d|--data(?:-raw)?)\s+["']([^"']*)["']/i);
  const body = dataMatch?.[1];

  const headerLines = headers.map((h) => {
    const [k, ...rest] = h.split(":");
    return `    "${k.trim()}": "${rest.join(":").trim()}",`;
  });

  const fetchCode = [
    `const response = await fetch("${url}", {`,
    `  method: "${method}",`,
    headers.length ? `  headers: {\n${headerLines.join("\n")}\n  },` : "",
    body ? `  body: ${JSON.stringify(body)},` : "",
    `});`,
    "",
    `const data = await response.json();`,
    `console.log(data);`,
  ]
    .filter(Boolean)
    .join("\n");

  return { output: fetchCode, debug: { message: `${method} ${url}` } };
}
