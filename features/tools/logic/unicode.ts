import type { TransformResult } from "@/features/tools/logic/transforms";

export function transformUnicode(input: string, mode: "encode" | "decode"): TransformResult {
  if (!input.trim()) return { output: "" };

  if (mode === "encode") {
    const output = [...input]
      .map((char) => {
        const code = char.charCodeAt(0);
        if (code > 127 || char === "\\") {
          return `\\u${code.toString(16).padStart(4, "0")}`;
        }
        return char;
      })
      .join("");
    return { output };
  }

  try {
    const output = input.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) =>
      String.fromCharCode(Number.parseInt(hex, 16)),
    );
    return { output };
  } catch {
    return { output: "", error: "Failed to decode Unicode escapes." };
  }
}
