import type { TransformResult } from "@/features/tools/logic/transforms";

import { formatFriendlyDate } from "@/lib/editor/time-format";

export type TimestampParseResult = {
  ms: number;
  iso: string;
  utc: string;
  unixSeconds: number;
  unixMillis: number;
};

function buildResult(ms: number): TimestampParseResult {
  const date = new Date(ms);
  return {
    ms,
    iso: date.toISOString(),
    utc: date.toUTCString(),
    unixSeconds: Math.floor(ms / 1000),
    unixMillis: ms,
  };
}

export function parseTimestampInput(input: string): TimestampParseResult | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^\d+$/.test(trimmed)) {
    const num = Number(trimmed);
    const ms = trimmed.length <= 10 ? num * 1000 : num;
    if (!Number.isFinite(ms)) return null;
    return buildResult(ms);
  }

  const parsed = Date.parse(trimmed);
  if (!Number.isNaN(parsed)) return buildResult(parsed);
  return null;
}

export function formatTimestampReport(input: string): TransformResult {
  if (!input.trim()) return { output: "" };

  const result = parseTimestampInput(input);
  if (!result) {
    return { output: "", error: "Could not parse timestamp. Use Unix seconds/ms or ISO date." };
  }

  const local = new Date(result.ms).toString();
  const friendly = formatFriendlyDate(new Date(result.ms));
  return {
    output: [
      `Friendly:     ${friendly}`,
      `Local:        ${local}`,
      `ISO 8601:     ${result.iso}`,
      `UTC:          ${result.utc}`,
      `Unix (sec):   ${result.unixSeconds}`,
      `Unix (ms):    ${result.unixMillis}`,
    ].join("\n"),
    debug: {
      message: "Parsed timestamp",
      details: [`Milliseconds: ${result.ms}`],
    },
  };
}

export function timestampNow(): TransformResult {
  return formatTimestampReport(String(Date.now()));
}
