import type { TransformResult } from "@/features/tools/logic/transforms";

export function diffText(a: string, b: string): TransformResult {
  if (!a.trim() && !b.trim()) return { output: "" };

  const linesA = a.split(/\r?\n/);
  const linesB = b.split(/\r?\n/);
  const max = Math.max(linesA.length, linesB.length);
  const output: string[] = [];
  let added = 0;
  let removed = 0;
  let changed = 0;

  for (let i = 0; i < max; i++) {
    const la = linesA[i];
    const lb = linesB[i];
    if (la === lb) {
      output.push(`  ${la ?? ""}`);
    } else if (la === undefined) {
      output.push(`+ ${lb}`);
      added++;
    } else if (lb === undefined) {
      output.push(`- ${la}`);
      removed++;
    } else {
      output.push(`- ${la}`);
      output.push(`+ ${lb}`);
      changed++;
    }
  }

  const summary = `${added} added, ${removed} removed, ${changed} changed`;
  return {
    output: [`--- Diff (${summary}) ---`, "", ...output].join("\n"),
    debug: { message: summary },
  };
}
