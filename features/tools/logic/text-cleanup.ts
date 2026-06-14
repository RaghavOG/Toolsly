import type { TransformResult } from "@/features/tools/logic/transforms";

export type TextCleanMode = "trim" | "normalize" | "remove-blank" | "collapse";

export function cleanText(input: string, mode: TextCleanMode): TransformResult {
  if (!input) return { output: "" };

  switch (mode) {
    case "trim":
      return {
        output: input
          .split(/\r?\n/)
          .map((line) => line.trim())
          .join("\n"),
      };
    case "normalize":
      return { output: input.replace(/\r\n/g, "\n").replace(/\t/g, "  ") };
    case "remove-blank":
      return {
        output: input
          .split(/\r?\n/)
          .filter((line) => line.trim())
          .join("\n"),
        debug: {
          message: "Removed blank lines",
          details: [`${input.split(/\r?\n/).length - input.split(/\r?\n/).filter((l) => l.trim()).length} lines removed`],
        },
      };
    case "collapse":
      return { output: input.replace(/[^\S\n]+/g, " ") };
    default:
      return { output: input };
  }
}

export function findReplaceText(
  input: string,
  find: string,
  replace: string,
  useRegex: boolean,
): TransformResult {
  if (!input.trim()) return { output: "" };
  if (!find) return { output: input, error: "Find text is required." };

  try {
    if (useRegex) {
      const regex = new RegExp(find, "g");
      const matches = input.match(regex)?.length ?? 0;
      return {
        output: input.replace(regex, replace),
        debug: { message: `${matches} replacement(s)` },
      };
    }
    const count = input.split(find).length - 1;
    return {
      output: input.split(find).join(replace),
      debug: { message: `${count} replacement(s)` },
    };
  } catch {
    return { output: "", error: "Invalid regular expression." };
  }
}
