import { describeTimeClaim, formatFriendlyDate, type TimeClaimInfo } from "@/lib/editor/time-format";

export type ParsedJwt = {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  parts: [string, string, string];
  timeClaims: TimeClaimInfo[];
  standardClaims: { key: string; value: string }[];
};

function decodePart(part: string): Record<string, unknown> {
  const padded = part.replace(/-/g, "+").replace(/_/g, "/");
  const json = atob(padded.padEnd(padded.length + ((4 - (padded.length % 4)) % 4), "="));
  return JSON.parse(json) as Record<string, unknown>;
}

export function parseJwt(input: string): { data?: ParsedJwt; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) return { data: undefined };

  const parts = trimmed.split(".");
  if (parts.length !== 3) return { error: "Invalid JWT format — expected header.payload.signature" };

  try {
    const header = decodePart(parts[0]);
    const payload = decodePart(parts[1]);
    const signature = parts[2];

    const timeClaims: TimeClaimInfo[] = [];
    if (typeof payload.exp === "number") timeClaims.push(describeTimeClaim("exp", payload.exp));
    if (typeof payload.iat === "number") timeClaims.push(describeTimeClaim("iat", payload.iat));
    if (typeof payload.nbf === "number") timeClaims.push(describeTimeClaim("nbf", payload.nbf));

    const standardKeys = ["sub", "iss", "aud", "jti", "name", "email", "role", "scope"] as const;
    const standardClaims = standardKeys
      .filter((key) => payload[key] !== undefined && payload[key] !== null)
      .map((key) => ({ key, value: String(payload[key]) }));

    return {
      data: {
        header,
        payload,
        signature,
        parts: [parts[0], parts[1], parts[2]],
        timeClaims,
        standardClaims,
      },
    };
  } catch {
    return { error: "Failed to decode JWT — check Base64url encoding." };
  }
}

/** Plain-text output for clipboard / legacy transform path */
export function formatJwtOutput(data: ParsedJwt): string {
  const lines: string[] = [
    "=== HEADER ===",
    JSON.stringify(data.header, null, 2),
    "",
    "=== PAYLOAD ===",
    JSON.stringify(data.payload, null, 2),
    "",
    "=== SIGNATURE ===",
    data.signature,
  ];

  if (data.timeClaims.length || data.standardClaims.length) {
    lines.push("", "=== CLAIMS ===");
    for (const claim of data.timeClaims) {
      lines.push(`${claim.label}: ${claim.friendly}`);
      lines.push(`  → ${claim.relative}`);
    }
    for (const claim of data.standardClaims) {
      lines.push(`${claim.key}: ${claim.value}`);
    }
  }

  return lines.join("\n");
}

export function decodeJwtStructured(input: string): { output: string; error?: string } {
  const result = parseJwt(input);
  if (result.error) return { output: "", error: result.error };
  if (!result.data) return { output: "" };
  return {
    output: formatJwtOutput(result.data),
    error: undefined,
  };
}

export { formatFriendlyDate };
