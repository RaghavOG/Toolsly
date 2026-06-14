import type { TransformResult } from "@/features/tools/logic/transforms";

const FIELD_LABELS = ["minute", "hour", "day of month", "month", "day of week"] as const;

function describeField(value: string, label: string): string {
  if (value === "*") return `every ${label}`;
  if (value.startsWith("*/")) return `every ${value.slice(2)} ${label}(s)`;
  if (value.includes(",")) return `${label} ${value.split(",").join(", ")}`;
  if (value.includes("-")) {
    const [a, b] = value.split("-");
    return `${label} from ${a} through ${b}`;
  }
  return `${label} ${value}`;
}

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function parseCronExpression(input: string): TransformResult {
  const trimmed = input.trim();
  if (!trimmed) return { output: "" };

  const parts = trimmed.split(/\s+/);
  if (parts.length < 5 || parts.length > 6) {
    return { output: "", error: "Cron must have 5 fields (or 6 with seconds)." };
  }

  const hasSeconds = parts.length === 6;
  const fields = hasSeconds ? parts : parts;
  const labels = hasSeconds ? (["second", ...FIELD_LABELS] as const) : FIELD_LABELS;

  const descriptions = fields.slice(0, labels.length).map((field, i) => {
    let desc = describeField(field, labels[i]);
    if (labels[i] === "day of week" && /^\d$/.test(field)) {
      desc = `on ${DOW[Number(field)] ?? field}`;
    }
    return `${labels[i].padEnd(14)} ${field.padEnd(8)} → ${desc}`;
  });

  return {
    output: [
      `Expression: ${trimmed}`,
      "",
      ...descriptions,
      "",
      "Field order: " + (hasSeconds ? "sec min hour dom mon dow" : "min hour dom mon dow"),
      "",
      "Tip: Use standard 5-field cron unless your scheduler expects seconds.",
    ].join("\n"),
    debug: { message: "Parsed cron expression", details: descriptions },
  };
}
