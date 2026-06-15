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

function formatInZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    dateStyle: "full",
    timeStyle: "long",
  }).format(date);
}

export function convertTimezone(input: string, fromZone: string, toZone: string): TransformResult {
  if (!input.trim()) return { output: "" };

  try {
    const parsed = Date.parse(input.includes("T") ? input : `${input}T00:00:00`);
    if (Number.isNaN(parsed)) {
      return { output: "", error: "Could not parse date/time. Use ISO format or a readable date." };
    }

    const date = new Date(parsed);
    const lines = [
      `Input:    ${input.trim()}`,
      `From:     ${formatInZone(date, fromZone)} (${fromZone})`,
      `To:       ${formatInZone(date, toZone)} (${toZone})`,
      "",
      `ISO UTC:  ${date.toISOString()}`,
      `Unix ms:  ${date.getTime()}`,
    ];

    if (fromZone !== toZone) {
      lines.push("", "All zones:");
      for (const zone of COMMON_TIMEZONES) {
        lines.push(`  ${zone.padEnd(22)} ${formatInZone(date, zone)}`);
      }
    }

    return { output: lines.join("\n") };
  } catch {
    return { output: "", error: "Timezone conversion failed." };
  }
}
