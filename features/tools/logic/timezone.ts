import type { TransformResult } from "@/features/tools/logic/transforms";

export const COMMON_TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Asia/Singapore",
  "Australia/Sydney",
];

export type TimezoneConversion = {
  date: Date;
  fromLabel: string;
  toLabel: string;
  isoUtc: string;
  unixMs: number;
  allZones: { zone: string; label: string }[];
};

export function formatInZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    dateStyle: "full",
    timeStyle: "long",
  }).format(date);
}

export function convertTimezoneDetailed(
  input: string,
  fromZone: string,
  toZone: string,
): { result?: TimezoneConversion; error?: string } {
  if (!input.trim()) return {};

  try {
    const parsed = Date.parse(input.includes("T") ? input : `${input}T00:00:00`);
    if (Number.isNaN(parsed)) {
      return { error: "Could not parse date/time. Use ISO format or a readable date." };
    }

    const date = new Date(parsed);
    return {
      result: {
        date,
        fromLabel: formatInZone(date, fromZone),
        toLabel: formatInZone(date, toZone),
        isoUtc: date.toISOString(),
        unixMs: date.getTime(),
        allZones: COMMON_TIMEZONES.map((zone) => ({
          zone,
          label: formatInZone(date, zone),
        })),
      },
    };
  } catch {
    return { error: "Timezone conversion failed." };
  }
}

export function convertTimezone(input: string, fromZone: string, toZone: string): TransformResult {
  const { result, error } = convertTimezoneDetailed(input, fromZone, toZone);
  if (error) return { output: "", error };
  if (!result) return { output: "" };

  const lines = [
    `Input:    ${input.trim()}`,
    `From:     ${result.fromLabel} (${fromZone})`,
    `To:       ${result.toLabel} (${toZone})`,
    "",
    `ISO UTC:  ${result.isoUtc}`,
    `Unix ms:  ${result.unixMs}`,
  ];

  if (fromZone !== toZone) {
    lines.push("", "All zones:");
    for (const entry of result.allZones) {
      lines.push(`  ${entry.zone.padEnd(22)} ${entry.label}`);
    }
  }

  return { output: lines.join("\n") };
}
