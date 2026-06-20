function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds} second${seconds === 1 ? "" : "s"}`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"}`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"}`;
  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"}`;
}

/** e.g. "Sunday, Jun 14, 7:00 PM" */
export function formatFriendlyDate(date: Date): string {
  return date.toLocaleString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export type TimeClaimInfo = {
  claim: "exp" | "iat" | "nbf";
  label: string;
  unix: number;
  date: Date;
  friendly: string;
  relative: string;
  tone: "success" | "warning" | "error" | "muted";
};

export function describeTimeClaim(claim: "exp" | "iat" | "nbf", unix: number, now = Date.now()): TimeClaimInfo {
  const date = new Date(unix * 1000);
  const friendly = formatFriendlyDate(date);
  const diff = date.getTime() - now;
  const abs = Math.abs(diff);

  if (claim === "exp") {
    if (diff < 0) {
      return {
        claim,
        label: "Expires",
        unix,
        date,
        friendly,
        relative: `Expired ${formatDuration(abs)} ago`,
        tone: "error",
      };
    }
    if (diff < 60_000) {
      return {
        claim,
        label: "Expires",
        unix,
        date,
        friendly,
        relative: "Expires in less than a minute",
        tone: "warning",
      };
    }
    return {
      claim,
      label: "Expires",
      unix,
      date,
      friendly,
      relative: `Expires in ${formatDuration(abs)}`,
      tone: diff < 3_600_000 ? "warning" : "success",
    };
  }

  if (claim === "iat") {
    return {
      claim,
      label: "Issued",
      unix,
      date,
      friendly,
      relative: diff <= 0 ? `Issued ${formatDuration(abs)} ago` : `Issues in ${formatDuration(abs)}`,
      tone: "muted",
    };
  }

  // nbf
  if (diff > 0) {
    return {
      claim,
      label: "Not before",
      unix,
      date,
      friendly,
      relative: `Valid in ${formatDuration(abs)}`,
      tone: "warning",
    };
  }
  return {
    claim,
    label: "Not before",
    unix,
    date,
    friendly,
    relative: `Active since ${formatDuration(abs)} ago`,
    tone: "success",
  };
}
