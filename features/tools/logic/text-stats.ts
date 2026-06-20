import type { TransformResult } from "@/features/tools/logic/transforms";

export type TextStats = {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  readingMinutes: number;
  bytes: number;
  paragraphs: number;
  charactersNoPunctuation: number;
};

export function getTextStats(input: string): TextStats {
  const trimmed = input.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const lines = input ? input.split(/\r?\n/).length : 0;
  const charactersNoSpaces = input.replace(/\s/g, "").length;
  const charactersNoPunctuation = input.replace(/[^\w\s]|_/g, "").length;
  const paragraphs = trimmed ? input.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
  const readingMinutes = words > 0 ? Math.max(1, Math.ceil(words / 200)) : 0;

  return {
    words,
    characters: input.length,
    charactersNoSpaces,
    lines,
    readingMinutes,
    bytes: new Blob([input]).size,
    paragraphs,
    charactersNoPunctuation,
  };
}

export function getWordStats(input: string): TransformResult {
  const stats = getTextStats(input);
  if (!input.trim()) {
    return {
      output: [
        `Words: ${stats.words}`,
        `Characters: ${stats.characters}`,
        `Characters (no spaces): ${stats.charactersNoSpaces}`,
        `Lines: ${stats.lines}`,
        `Reading time: ~${stats.readingMinutes} min`,
      ].join("\n"),
    };
  }

  return {
    output: [
      `Words: ${stats.words}`,
      `Characters: ${stats.characters}`,
      `Characters (no spaces): ${stats.charactersNoSpaces}`,
      `Lines: ${stats.lines}`,
      `Reading time: ~${stats.readingMinutes} min`,
    ].join("\n"),
  };
}
