import type { TransformResult } from "@/features/tools/logic/transforms";

const HTTP_STATUS: Record<number, string> = {
  100: "Continue",
  101: "Switching Protocols",
  200: "OK",
  201: "Created",
  204: "No Content",
  301: "Moved Permanently",
  302: "Found",
  304: "Not Modified",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  405: "Method Not Allowed",
  408: "Request Timeout",
  409: "Conflict",
  413: "Payload Too Large",
  418: "I'm a teapot",
  422: "Unprocessable Entity",
  429: "Too Many Requests",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable",
  504: "Gateway Timeout",
};

const MIME_TYPES: Record<string, string> = {
  json: "application/json",
  xml: "application/xml",
  html: "text/html",
  css: "text/css",
  js: "application/javascript",
  ts: "application/typescript",
  txt: "text/plain",
  csv: "text/csv",
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  zip: "application/zip",
  gz: "application/gzip",
  mp4: "video/mp4",
  mp3: "audio/mpeg",
  wasm: "application/wasm",
};

export const COMMON_MIME_EXTENSIONS = Object.keys(MIME_TYPES);

export type MimeLookupResult = {
  extension?: string;
  mime?: string;
  matches?: { extension: string; mime: string }[];
};

export function lookupMimeStructured(input: string): { data?: MimeLookupResult; error?: string } {
  const trimmed = input.trim().toLowerCase().replace(/^\./, "");
  if (!trimmed) return {};

  if (trimmed.includes("/")) {
    const ext = Object.entries(MIME_TYPES).find(([, mime]) => mime === trimmed)?.[0];
    return ext
      ? { data: { extension: ext, mime: trimmed } }
      : { data: { mime: trimmed } };
  }

  const mime = MIME_TYPES[trimmed];
  if (mime) return { data: { extension: trimmed, mime } };

  const matches = Object.entries(MIME_TYPES)
    .filter(([, m]) => m.includes(trimmed))
    .map(([extension, m]) => ({ extension, mime: m }));

  return matches.length
    ? { data: { matches } }
    : { error: "Unknown extension. Try: json, png, pdf, svg, etc." };
}

export type UserAgentInfo = {
  browser: string;
  os: string;
  mobile: boolean;
  raw: string;
};

export function parseUserAgentStructured(input: string): UserAgentInfo | null {
  if (!input.trim()) return null;
  const ua = input.trim();
  const browser =
    ua.match(/Edg\/([\d.]+)/)?.[0]?.replace("Edg/", "Edge ") ??
    ua.match(/Chrome\/([\d.]+)/)?.[0]?.replace("Chrome/", "Chrome ") ??
    ua.match(/Firefox\/([\d.]+)/)?.[0]?.replace("Firefox/", "Firefox ") ??
    ua.match(/Version\/([\d.]+).*Safari/)?.[0] ??
    "Unknown";
  const os =
    ua.includes("Windows NT 10") ? "Windows 10/11" :
    ua.includes("Windows") ? "Windows" :
    ua.includes("Mac OS X") ? "macOS" :
    ua.includes("Android") ? "Android" :
    ua.includes("iPhone") || ua.includes("iPad") ? "iOS" :
    ua.includes("Linux") ? "Linux" : "Unknown";

  return { browser, os, mobile: /Mobile|Android|iPhone|iPad/i.test(ua), raw: ua };
}

export function lookupHttpStatus(input: string): TransformResult {
  const trimmed = input.trim();
  if (!trimmed) return { output: "" };
  const code = Number(trimmed);
  if (!Number.isInteger(code) || code < 100 || code > 599) {
    return { output: "", error: "Enter a valid HTTP status code (100–599)." };
  }
  const text = HTTP_STATUS[code];
  const category =
    code < 200 ? "Informational" : code < 300 ? "Success" : code < 400 ? "Redirection" : code < 500 ? "Client Error" : "Server Error";
  return {
    output: [
      `Code:     ${code}`,
      `Message:  ${text ?? "Unknown status"}`,
      `Category: ${category}`,
    ].join("\n"),
    debug: { message: text ?? "Unknown" },
  };
}

export function lookupMimeType(input: string): TransformResult {
  const trimmed = input.trim().toLowerCase().replace(/^\./, "");
  if (!trimmed) return { output: "" };

  if (trimmed.includes("/")) {
    const ext = Object.entries(MIME_TYPES).find(([, mime]) => mime === trimmed)?.[0];
    return {
      output: ext ? `Extension: .${ext}\nMIME:      ${trimmed}` : `MIME: ${trimmed}\n(no known extension mapping)`,
    };
  }

  const mime = MIME_TYPES[trimmed];
  if (!mime) {
    const matches = Object.entries(MIME_TYPES)
      .filter(([, m]) => m.includes(trimmed))
      .map(([ext, m]) => `.${ext} → ${m}`);
    return matches.length
      ? { output: matches.join("\n"), debug: { message: `${matches.length} match(es)` } }
      : { output: "", error: "Unknown extension. Try: json, png, pdf, svg, etc." };
  }
  return { output: `Extension: .${trimmed}\nMIME:      ${mime}` };
}

export function parseUserAgent(input: string): TransformResult {
  const info = parseUserAgentStructured(input);
  if (!info) return { output: "" };
  return {
    output: [
      `Browser:  ${info.browser}`,
      `OS:       ${info.os}`,
      `Mobile:   ${info.mobile ? "Yes" : "No"}`,
      "",
      "Raw:",
      info.raw,
    ].join("\n"),
  };
}
