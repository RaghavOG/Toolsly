import type { TransformResult } from "@/features/tools/logic/transforms";

export type LineSortMode = "asc" | "desc" | "reverse" | "shuffle" | "dedupe";

export function transformLines(input: string, mode: LineSortMode): TransformResult {
  if (!input.trim()) return { output: "" };

  const lines = input.split(/\r?\n/);

  switch (mode) {
    case "asc":
      return { output: [...lines].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" })).join("\n") };
    case "desc":
      return { output: [...lines].sort((a, b) => b.localeCompare(a, undefined, { sensitivity: "base" })).join("\n") };
    case "reverse":
      return { output: [...lines].reverse().join("\n") };
    case "shuffle":
      return { output: shuffle(lines).join("\n") };
    case "dedupe": {
      const seen = new Set<string>();
      const deduped: string[] = [];
      for (const line of lines) {
        if (seen.has(line)) continue;
        seen.add(line);
        deduped.push(line);
      }
      return {
        output: deduped.join("\n"),
        debug: { message: `Removed ${lines.length - deduped.length} duplicate line(s)` },
      };
    }
    default:
      return { output: input };
  }
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
