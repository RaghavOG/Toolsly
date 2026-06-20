import type { ColorFormat } from "@/features/tools/logic/color-convert";

export type ParsedColor = {
  hex: string;
  rgb: string;
  hsl: string;
  r: number;
  g: number;
  b: number;
};

export type HttpStatusInfo = {
  code: number;
  message: string;
  category: string;
  tone: "info" | "success" | "redirect" | "warning" | "error";
};

export type CronField = {
  name: string;
  value: string;
  description: string;
  tone: "cyan" | "emerald" | "amber" | "violet" | "rose" | "sky";
};

export type RegexMatchInfo = {
  index: number;
  match: string;
  position: number;
  groups: string[];
};

export function getRegexMatchList(pattern: string, text: string): { matches: RegexMatchInfo[]; error?: string } {
  if (!pattern.trim()) return { matches: [] };
  try {
    const regex = new RegExp(pattern, "g");
    const matches = [...text.matchAll(regex)].map((m, i) => ({
      index: i + 1,
      match: m[0],
      position: m.index ?? 0,
      groups: m.slice(1).map((g) => g ?? ""),
    }));
    return { matches };
  } catch {
    return { matches: [], error: "Invalid regular expression." };
  }
}

export function getHttpStatusInfo(input: string): { data?: HttpStatusInfo; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) return {};
  const code = Number(trimmed);
  if (!Number.isInteger(code) || code < 100 || code > 599) {
    return { error: "Enter a valid HTTP status code (100–599)." };
  }

  const HTTP_STATUS: Record<number, string> = {
    100: "Continue",
    200: "OK",
    201: "Created",
    204: "No Content",
    301: "Moved Permanently",
    302: "Found",
    400: "Bad Request",
    401: "Unauthorized",
    403: "Forbidden",
    404: "Not Found",
    422: "Unprocessable Entity",
    429: "Too Many Requests",
    500: "Internal Server Error",
    502: "Bad Gateway",
    503: "Service Unavailable",
  };

  const message = HTTP_STATUS[code] ?? "Unknown status";
  let category = "Server Error";
  let tone: HttpStatusInfo["tone"] = "error";
  if (code < 200) {
    category = "Informational";
    tone = "info";
  } else if (code < 300) {
    category = "Success";
    tone = "success";
  } else if (code < 400) {
    category = "Redirection";
    tone = "redirect";
  } else if (code < 500) {
    category = "Client Error";
    tone = "warning";
  }

  return { data: { code, message, category, tone } };
}

const CRON_TONES: CronField["tone"][] = ["cyan", "emerald", "amber", "violet", "rose", "sky"];
const FIELD_LABELS = ["minute", "hour", "day of month", "month", "day of week"] as const;
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function describeCronField(value: string, label: string): string {
  if (value === "*") return `every ${label}`;
  if (value.startsWith("*/")) return `every ${value.slice(2)} ${label}(s)`;
  if (value.includes(",")) return `${label}: ${value.split(",").join(", ")}`;
  if (value.includes("-")) {
    const [a, b] = value.split("-");
    return `${label} from ${a} through ${b}`;
  }
  if (label === "day of week" && /^\d$/.test(value)) return `on ${DOW[Number(value)] ?? value}`;
  return `${label} ${value}`;
}

export function parseCronFields(input: string): { fields?: CronField[]; error?: string; expression?: string } {
  const trimmed = input.trim();
  if (!trimmed) return {};
  const parts = trimmed.split(/\s+/);
  if (parts.length < 5 || parts.length > 6) {
    return { error: "Cron must have 5 fields (or 6 with seconds)." };
  }
  const hasSeconds = parts.length === 6;
  const labels = hasSeconds ? (["second", ...FIELD_LABELS] as const) : FIELD_LABELS;

  const fields = parts.slice(0, labels.length).map((value, i) => ({
    name: labels[i],
    value,
    description: describeCronField(value, labels[i]),
    tone: CRON_TONES[i % CRON_TONES.length],
  }));

  return { fields, expression: trimmed };
}

// Re-export color parsing — import from color-convert in workspace
export type { ColorFormat };
