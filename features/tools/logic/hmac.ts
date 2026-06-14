export type HmacAlgorithm = "SHA-256" | "SHA-512";

export const HMAC_ALGORITHMS: HmacAlgorithm[] = ["SHA-256", "SHA-512"];

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function computeHmac(
  message: string,
  secret: string,
  algorithm: HmacAlgorithm,
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: algorithm },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return toHex(signature);
}

export async function computeHmacAll(
  message: string,
  secret: string,
): Promise<Record<HmacAlgorithm, string>> {
  const entries = await Promise.all(
    HMAC_ALGORITHMS.map(async (algorithm) => [algorithm, await computeHmac(message, secret, algorithm)] as const),
  );
  return Object.fromEntries(entries) as Record<HmacAlgorithm, string>;
}

export function formatHmacOutput(hmacs: Record<HmacAlgorithm, string>): string {
  return HMAC_ALGORITHMS.map((algorithm) => `HMAC-${algorithm}:\n${hmacs[algorithm]}`).join("\n\n");
}
