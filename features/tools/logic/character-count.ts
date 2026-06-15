import type { TransformResult } from "@/features/tools/logic/transforms";

export function countCharacters(input: string): TransformResult {
  const chars = input.length;
  const charsNoSpaces = input.replace(/\s/g, "").length;
  const charsNoPunctuation = input.replace(/[^\w\s]|_/g, "").length;
  const bytes = new Blob([input]).size;
  const lines = input ? input.split(/\r?\n/).length : 0;
  const paragraphs = input.trim() ? input.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;

  return {
    output: [
      `Characters:              ${chars}`,
      `Characters (no spaces):    ${charsNoSpaces}`,
      `Characters (no punct.):  ${charsNoPunctuation}`,
      `Bytes (UTF-8):           ${bytes}`,
      `Lines:                   ${lines}`,
      `Paragraphs:              ${paragraphs}`,
    ].join("\n"),
  };
}
