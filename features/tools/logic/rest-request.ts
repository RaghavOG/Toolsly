import type { TransformResult } from "@/features/tools/logic/transforms";

export type RestRequestInput = {
  method: string;
  url: string;
  headers: string;
  body: string;
};

export function buildRestRequest(input: RestRequestInput): TransformResult {
  const { method, url, headers, body } = input;
  if (!url.trim()) return { output: "", error: "URL is required." };

  const headerMap: Record<string, string> = {};
  for (const line of headers.split(/\r?\n/).filter(Boolean)) {
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    headerMap[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }

  const headerLines = Object.entries(headerMap).map(([k, v]) => `    "${k}": "${v}",`);
  const hasBody = body.trim() && !["GET", "HEAD"].includes(method.toUpperCase());

  const fetchCode = [
    `const response = await fetch("${url.trim()}", {`,
    `  method: "${method.toUpperCase()}",`,
    headerLines.length ? `  headers: {\n${headerLines.join("\n")}\n  },` : "",
    hasBody ? `  body: ${JSON.stringify(body)},` : "",
    `});`,
    "",
    `console.log(response.status, await response.text());`,
  ]
    .filter(Boolean)
    .join("\n");

  const curlHeaders = Object.entries(headerMap).map(([k, v]) => `-H "${k}: ${v}"`);
  const curl = [
    "curl",
    `-X ${method.toUpperCase()}`,
    `"${url.trim()}"`,
    ...curlHeaders,
    hasBody ? `-d '${body.replace(/'/g, "'\\''")}'` : "",
  ]
    .filter(Boolean)
    .join(" \\\n  ");

  const rawHttp = [
    `${method.toUpperCase()} ${new URL(url.trim()).pathname + new URL(url.trim()).search} HTTP/1.1`,
    `Host: ${new URL(url.trim()).host}`,
    ...Object.entries(headerMap).map(([k, v]) => `${k}: ${v}`),
    hasBody ? `Content-Length: ${new Blob([body]).size}` : "",
    "",
    hasBody ? body : "",
  ]
    .filter((line, i, arr) => !(line === "" && i === arr.length - 1 && !hasBody))
    .join("\n");

  return {
    output: ["=== JavaScript fetch ===", fetchCode, "", "=== cURL ===", curl, "", "=== Raw HTTP ===", rawHttp].join(
      "\n",
    ),
    debug: { message: `${method.toUpperCase()} ${url.trim()}` },
  };
}

export function buildWebhookCurl(input: RestRequestInput & { secret?: string }): TransformResult {
  const base = buildRestRequest(input);
  if (base.error) return base;

  const signatureHint = input.secret
    ? [
        "",
        "=== Webhook signature (HMAC-SHA256) ===",
        "Sign the raw body with your secret and send as:",
        "  X-Signature-SHA256: <hex digest>",
        "",
        "Use the HMAC Generator tool with your payload + secret.",
      ].join("\n")
    : "";

  return { output: base.output + signatureHint, debug: base.debug };
}
