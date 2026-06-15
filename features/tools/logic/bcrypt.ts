import bcrypt from "bcryptjs";

export type BcryptResult = {
  output: string;
  error?: string;
};

export async function hashBcrypt(password: string, rounds: number): Promise<BcryptResult> {
  if (!password) return { output: "", error: "Password is required." };
  const saltRounds = Math.max(4, Math.min(rounds, 15));
  try {
    const hash = await bcrypt.hash(password, saltRounds);
    return {
      output: [
        `Hash:   ${hash}`,
        `Rounds: ${saltRounds}`,
        "",
        "Use the Verify tab to test this hash against the original password.",
      ].join("\n"),
    };
  } catch {
    return { output: "", error: "Bcrypt hashing failed." };
  }
}

export async function verifyBcrypt(password: string, hash: string): Promise<BcryptResult> {
  if (!password || !hash.trim()) return { output: "", error: "Password and hash are required." };
  try {
    const match = await bcrypt.compare(password, hash.trim());
    return {
      output: match
        ? "✓ Match — password verifies against this bcrypt hash."
        : "✗ No match — password does not verify.",
    };
  } catch {
    return { output: "", error: "Invalid bcrypt hash format." };
  }
}

export function parseBcryptHash(hash: string): BcryptResult {
  const trimmed = hash.trim();
  if (!trimmed) return { output: "" };

  const match = trimmed.match(/^\$2[aby]?\$(\d{2})\$(.{22})(.{31})$/);
  if (!match) {
    return { output: "", error: "Not a valid bcrypt hash." };
  }

  return {
    output: [
      "Algorithm: bcrypt",
      `Cost:      ${Number(match[1])} rounds`,
      `Salt:      ${match[2]}`,
      `Hash:      ${match[3]}`,
      "",
      `Full:      ${trimmed}`,
    ].join("\n"),
  };
}
