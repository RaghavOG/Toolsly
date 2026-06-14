import type { TransformResult } from "@/features/tools/logic/transforms";

function toBase64Url(data: ArrayBuffer | Uint8Array): string {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  let binary = "";
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  const saltBuffer = new Uint8Array(salt);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: saltBuffer, iterations: 100_000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encryptAes(text: string, password: string): Promise<TransformResult> {
  if (!text.trim()) return { output: "" };
  if (!password) return { output: "", error: "Password is required." };

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));

  const payload = {
    v: 1,
    salt: toBase64Url(salt),
    iv: toBase64Url(iv),
    data: toBase64Url(encrypted),
  };

  return { output: JSON.stringify(payload, null, 2), debug: { message: "AES-256-GCM encrypted" } };
}

export async function decryptAes(input: string, password: string): Promise<TransformResult> {
  if (!input.trim()) return { output: "" };
  if (!password) return { output: "", error: "Password is required." };

  try {
    const payload = JSON.parse(input) as { salt: string; iv: string; data: string };
    const fromB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const salt = fromB64(payload.salt);
    const iv = fromB64(payload.iv);
    const data = fromB64(payload.data);
    const key = await deriveKey(password, new Uint8Array(salt));
    const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(iv) }, key, new Uint8Array(data));
    return { output: new TextDecoder().decode(decrypted), debug: { message: "Decrypted successfully" } };
  } catch {
    return { output: "", error: "Decryption failed. Check password and ciphertext." };
  }
}

function base64UrlEncode(obj: unknown): string {
  const json = JSON.stringify(obj);
  return btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function generateJwt(
  header: Record<string, unknown>,
  payload: Record<string, unknown>,
  secret: string,
): Promise<TransformResult> {
  if (!secret) return { output: "", error: "Secret is required for HS256 signing." };

  const encodedHeader = base64UrlEncode({ alg: "HS256", typ: "JWT", ...header });
  const encodedPayload = base64UrlEncode(payload);
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signingInput));
  const encodedSig = toBase64Url(signature);

  return { output: `${signingInput}.${encodedSig}`, debug: { message: "HS256 JWT signed" } };
}
