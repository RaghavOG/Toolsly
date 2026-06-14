export type InputKind = "json" | "jwt" | "url" | "base64" | "uuid" | "text";

export type DetectionResult = {
  kind: InputKind;
  confidence: number;
  label: string;
  toolSlug: string;
  mode?: "encode" | "decode";
  reason: string;
};

function tryParseJson(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return false;
  try {
    JSON.parse(trimmed);
    return true;
  } catch {
    return false;
  }
}

function isJwt(value: string): boolean {
  const trimmed = value.trim();
  const parts = trimmed.split(".");
  if (parts.length !== 3) return false;
  return parts.every((part) => /^[A-Za-z0-9_-]+$/.test(part) && part.length > 0);
}

function isUrl(value: string): boolean {
  const trimmed = value.trim();
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value.trim(),
  );
}

function isBase64(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 4 || trimmed.length % 4 !== 0) return false;
  if (!/^[A-Za-z0-9+/]+=*$/.test(trimmed)) return false;
  try {
    atob(trimmed);
    return true;
  } catch {
    return false;
  }
}

/** Detect input type and suggest the best tool. Higher confidence = more certain. */
export function detectInput(raw: string): DetectionResult | null {
  const value = raw.trim();
  if (!value) return null;

  const candidates: DetectionResult[] = [];

  if (isJwt(value)) {
    candidates.push({
      kind: "jwt",
      confidence: 0.98,
      label: "JWT",
      toolSlug: "jwt-decoder",
      reason: "Three-part token structure detected",
    });
  }

  if (tryParseJson(value)) {
    candidates.push({
      kind: "json",
      confidence: isJwt(value) ? 0.7 : 0.95,
      label: "JSON",
      toolSlug: "json-formatter",
      reason: "Valid JSON structure",
    });
  }

  if (isUrl(value)) {
    candidates.push({
      kind: "url",
      confidence: 0.92,
      label: "URL",
      toolSlug: "url-encode",
      mode: "decode",
      reason: "HTTP(S) URL detected",
    });
  }

  if (isUuid(value)) {
    candidates.push({
      kind: "uuid",
      confidence: 0.9,
      label: "UUID",
      toolSlug: "uuid-generator",
      reason: "RFC 4122 UUID format",
    });
  }

  if (isBase64(value) && !isJwt(value)) {
    candidates.push({
      kind: "base64",
      confidence: 0.88,
      label: "Base64",
      toolSlug: "base64",
      mode: "decode",
      reason: "Valid Base64 encoding",
    });
  }

  if (candidates.length === 0) {
    return {
      kind: "text",
      confidence: 0.3,
      label: "Text",
      toolSlug: "word-counter",
      reason: "No specific format detected",
    };
  }

  return candidates.sort((a, b) => b.confidence - a.confidence)[0];
}

export function detectAll(raw: string): DetectionResult[] {
  const value = raw.trim();
  if (!value) return [];

  const all: DetectionResult[] = [];
  const primary = detectInput(value);
  if (primary) all.push(primary);

  if (primary?.kind !== "json" && tryParseJson(value)) {
    all.push({
      kind: "json",
      confidence: 0.95,
      label: "JSON",
      toolSlug: "json-formatter",
      reason: "Valid JSON structure",
    });
  }

  return all;
}
