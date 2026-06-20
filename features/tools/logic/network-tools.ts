import type { TransformResult } from "@/features/tools/logic/transforms";

export function buildQueryParams(input: string): TransformResult {
  const parsed = parseQueryParamsStructured(input);
  if (parsed.error) return { output: "", error: parsed.error };
  if (!parsed.pairs.length) return { output: "" };
  return {
    output: [
      parsed.query,
      "",
      "Decoded:",
      ...parsed.pairs.map(([k, v]) => `  ${k} = ${v}`),
    ].join("\n"),
    debug: { message: `${parsed.pairs.length} parameter(s)` },
  };
}

export function parseQueryParamsStructured(input: string): {
  pairs: [string, string][];
  query: string;
  error?: string;
} {
  const trimmed = input.trim();
  if (!trimmed) return { pairs: [], query: "" };

  const lines = trimmed.split(/\r?\n/).filter(Boolean);
  const params = new URLSearchParams();

  for (const line of lines) {
    const eq = line.indexOf("=");
    if (eq === -1) params.append(line.trim(), "");
    else params.append(line.slice(0, eq).trim(), line.slice(eq + 1).trim());
  }

  return {
    pairs: [...params.entries()],
    query: params.toString(),
  };
}

export function buildUtmUrl(
  input: string,
  utm: { source: string; medium: string; campaign: string; term?: string; content?: string },
): TransformResult {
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
  const method = trimmed.match(/-X\s+(\w+)/i)?.[1]?.toUpperCase() ?? "GET";
  const urlMatch = trimmed.match(/"(https?:\/\/[^"]+)"|'(https?:\/\/[^']+)'|(https?:\/\/[^\s]+)/);
  const url = urlMatch?.[1] ?? urlMatch?.[2] ?? urlMatch?.[3] ?? "";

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

export function fetchToCurl(input: string): TransformResult {
  if (!input.trim()) return { output: "" };

  const urlMatch = input.match(/fetch\s*\(\s*["'`]([^"'`]+)["'`]/);
  const url = urlMatch?.[1];
  if (!url) return { output: "", error: "Could not find fetch URL in input." };

  const methodMatch = input.match(/method\s*:\s*["'`](\w+)["'`]/i);
  const method = methodMatch?.[1]?.toUpperCase() ?? "GET";

  const headerBlock = input.match(/headers\s*:\s*\{([\s\S]*?)\}/);
  const headers: string[] = [];
  if (headerBlock) {
    const pairs = headerBlock[1].matchAll(/["'`]([^"'`]+)["'`]\s*:\s*["'`]([^"'`]*)["'`]/g);
    for (const [, key, value] of pairs) {
      headers.push(`-H "${key}: ${value}"`);
    }
  }

  const bodyMatch = input.match(/body\s*:\s*(["'`][^"'`]*["'`]|JSON\.stringify\([^)]+\))/);
  let dataFlag = "";
  if (bodyMatch) {
    const raw = bodyMatch[1];
    const literal = raw.match(/^["'`](.*)["'`]$/)?.[1];
    dataFlag = literal !== undefined ? `-d '${literal}'` : `-d '${raw}'`;
  }

  const parts = ["curl", method !== "GET" ? `-X ${method}` : "", `"${url}"`, ...headers, dataFlag].filter(Boolean);

  return { output: parts.join(" \\\n  "), debug: { message: `${method} ${url}` } };
}

export function parseHttpHeaders(input: string): TransformResult {
  const parsed = parseHttpHeadersStructured(input);
  if (parsed.error) return { output: "", error: parsed.error };
  if (!parsed.headers.length) return { output: "" };

  return {
    output: [
      `Headers: ${parsed.headers.length}`,
      "",
      ...parsed.headers.map((h) => `${h.name}: ${h.value}`),
      "",
      "JSON:",
      JSON.stringify(Object.fromEntries(parsed.headers.map((h) => [h.name, h.value])), null, 2),
    ].join("\n"),
    debug: { message: `${parsed.headers.length} header(s)` },
  };
}

export function parseHttpHeadersStructured(input: string): {
  headers: { name: string; value: string }[];
  error?: string;
} {
  if (!input.trim()) return { headers: [] };

  const lines = input.trim().split(/\r?\n/);
  const headers: { name: string; value: string }[] = [];

  for (const line of lines) {
    if (!line.trim() || line.startsWith("HTTP/")) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    headers.push({
      name: line.slice(0, colon).trim(),
      value: line.slice(colon + 1).trim(),
    });
  }

  if (headers.length === 0) {
    return { headers: [], error: "No headers found. Paste raw HTTP headers (Name: value)." };
  }

  return { headers };
}

export function parseContentType(input: string): TransformResult {
  const parsed = parseContentTypeStructured(input);
  if (!parsed) return { output: "" };

  return {
    output: [
      `MIME:     ${parsed.mime}`,
      `Type:     ${parsed.type}`,
      `Subtype:  ${parsed.subtype}`,
      "",
      ...(Object.keys(parsed.params).length
        ? ["Parameters:", ...Object.entries(parsed.params).map(([k, v]) => `  ${k} = ${v}`)]
        : ["Parameters: (none)"]),
    ].join("\n"),
  };
}

export function parseContentTypeStructured(input: string) {
  if (!input.trim()) return null;

  const parts = input.trim().split(";");
  const mime = parts[0].trim().toLowerCase();
  const params: Record<string, string> = {};

  for (const part of parts.slice(1)) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    params[part.slice(0, eq).trim().toLowerCase()] = part.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
  }

  const [type, subtype] = mime.split("/");
  return { mime, type: type ?? "—", subtype: subtype ?? "—", params };
}
