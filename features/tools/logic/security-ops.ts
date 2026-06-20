import type { TransformResult } from "@/features/tools/logic/transforms";

export type StrengthScore = 0 | 1 | 2 | 3 | 4;

const COMMON_PASSWORDS = new Set([
  "password",
  "123456",
  "12345678",
  "qwerty",
  "abc123",
  "password123",
  "admin",
  "letmein",
  "welcome",
  "monkey",
]);

export type PasswordStrengthAnalysis = {
  score: StrengthScore;
  label: string;
  feedback: string[];
  length: number;
  variety: number;
  hasLower: boolean;
  hasUpper: boolean;
  hasDigit: boolean;
  hasSymbol: boolean;
};

export function analyzePasswordStrengthDetailed(password: string): PasswordStrengthAnalysis | null {
  if (!password) return null;

  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) score++;
  else feedback.push("Use at least 8 characters.");
  if (password.length >= 12) score++;
  else if (password.length >= 8) feedback.push("12+ characters is stronger.");

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  const variety = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;

  if (variety >= 3) score++;
  else feedback.push("Mix uppercase, lowercase, numbers, and symbols.");
  if (variety === 4 && password.length >= 16) score++;

  if (COMMON_PASSWORDS.has(password.toLowerCase())) {
    score = 0;
    feedback.unshift("This is a commonly used password.");
  }
  if (/(.)\1{2,}/.test(password)) feedback.push("Avoid repeated characters.");
  if (/^[a-z]+$/i.test(password)) feedback.push("Add numbers or symbols.");

  const clamped = Math.min(4, Math.max(0, score)) as StrengthScore;
  const labels: Record<StrengthScore, string> = {
    0: "Very weak",
    1: "Weak",
    2: "Fair",
    3: "Strong",
    4: "Very strong",
  };

  return {
    score: clamped,
    label: labels[clamped],
    feedback,
    length: password.length,
    variety,
    hasLower,
    hasUpper,
    hasDigit,
    hasSymbol,
  };
}

export function analyzePasswordStrength(password: string): TransformResult {
  const analysis = analyzePasswordStrengthDetailed(password);
  if (!analysis) return { output: "" };

  const bar = "█".repeat(analysis.score) + "░".repeat(4 - analysis.score);

  return {
    output: [
      `Strength: ${analysis.label} (${analysis.score}/4)`,
      `[${bar}]`,
      "",
      `Length: ${analysis.length}`,
      `Character types: ${analysis.variety}/4 (lower, upper, digit, symbol)`,
      "",
      analysis.feedback.length ? "Suggestions:" : "Looks good!",
      ...analysis.feedback.map((line) => `• ${line}`),
    ].join("\n"),
    debug: {
      message: analysis.label,
      details: [`Score: ${analysis.score}/4`, `Length: ${analysis.length}`],
    },
  };
}

export type TokenFormat = "hex" | "base64url";

export function generateSecureToken(length: number, format: TokenFormat = "hex"): string {
  const bytes = Math.ceil(length / (format === "hex" ? 2 : 1.5));
  const buffer = crypto.getRandomValues(new Uint8Array(Math.max(bytes, 16)));

  if (format === "hex") {
    return Array.from(buffer.slice(0, Math.ceil(length / 2)))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, length);
  }

  return btoa(String.fromCharCode(...buffer))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
    .slice(0, length);
}

export function generateRandomNumber(min: number, max: number, count: number): string {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const n = Math.max(1, Math.min(count, 100));
  const values = Array.from({ length: n }, () => {
    const range = hi - lo + 1;
    return Math.floor(crypto.getRandomValues(new Uint32Array(1))[0] % range) + lo;
  });
  return values.join("\n");
}

export function generateRandomString(length: number, charset = "alphanumeric"): string {
  const sets: Record<string, string> = {
    alphanumeric: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
    alpha: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
    numeric: "0123456789",
    hex: "0123456789abcdef",
    symbols: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*-_=+",
  };
  const chars = sets[charset] ?? sets.alphanumeric;
  const values = crypto.getRandomValues(new Uint32Array(Math.max(length, 1)));
  return Array.from(values, (v) => chars[v % chars.length]).join("").slice(0, length);
}
