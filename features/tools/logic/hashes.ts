export type HashAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

export const HASH_ALGORITHMS: HashAlgorithm[] = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function hashText(input: string, algorithm: HashAlgorithm): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest(algorithm, data);
  return toHex(digest);
}

export async function hashTextAll(input: string): Promise<Record<HashAlgorithm, string>> {
  const entries = await Promise.all(
    HASH_ALGORITHMS.map(async (algorithm) => [algorithm, await hashText(input, algorithm)] as const),
  );
  return Object.fromEntries(entries) as Record<HashAlgorithm, string>;
}

export async function hashFile(file: File): Promise<Record<HashAlgorithm, string>> {
  const buffer = await file.arrayBuffer();
  const entries = await Promise.all(
    HASH_ALGORITHMS.map(async (algorithm) => {
      const digest = await crypto.subtle.digest(algorithm, buffer);
      return [algorithm, toHex(digest)] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<HashAlgorithm, string>;
}

export function formatHashOutput(hashes: Record<HashAlgorithm, string>): string {
  return HASH_ALGORITHMS.map((algorithm) => `${algorithm}:\n${hashes[algorithm]}`).join("\n\n");
}
