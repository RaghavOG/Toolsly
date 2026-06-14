import { getStorageKey, isBrowser } from "@/lib/storage/keys";

const USAGE_KEY = getStorageKey("usage-stats");

export type UsageStats = Record<string, number>;
export type UsageEntry = { slug: string; count: number };

const EMPTY_STATS: UsageStats = {};
const EMPTY_TOP: UsageEntry[] = [];

let statsCache: UsageStats = EMPTY_STATS;
let statsRaw = "";
let topUsedCache: UsageEntry[] = EMPTY_TOP;
let topUsedCacheRaw = "";

function readStatsCached(): UsageStats {
  if (!isBrowser()) return EMPTY_STATS;
  const raw = localStorage.getItem(USAGE_KEY) ?? "";
  if (raw === statsRaw) return statsCache;
  statsRaw = raw;
  if (!raw) {
    statsCache = EMPTY_STATS;
    return statsCache;
  }
  try {
    statsCache = JSON.parse(raw) as UsageStats;
  } catch {
    statsCache = EMPTY_STATS;
  }
  return statsCache;
}

function writeStats(stats: UsageStats) {
  if (!isBrowser()) return;
  const raw = JSON.stringify(stats);
  localStorage.setItem(USAGE_KEY, raw);
  statsRaw = raw;
  statsCache = stats;
  topUsedCacheRaw = "";
  window.dispatchEvent(new CustomEvent("toolsly:usage-changed"));
}

export function trackToolUsage(slug: string) {
  const stats = { ...readStatsCached() };
  stats[slug] = (stats[slug] ?? 0) + 1;
  writeStats(stats);
}

export function getUsageStats(): UsageStats {
  return readStatsCached();
}

export function getTopUsedTools(limit = 5): UsageEntry[] {
  if (!isBrowser()) return EMPTY_TOP;
  const raw = localStorage.getItem(USAGE_KEY) ?? "";
  const cacheKey = `${raw}:${limit}`;
  if (cacheKey === topUsedCacheRaw) return topUsedCache;

  const entries = Object.entries(readStatsCached())
    .map(([slug, count]) => ({ slug, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);

  topUsedCacheRaw = cacheKey;
  topUsedCache = entries.length > 0 ? entries : EMPTY_TOP;
  return topUsedCache;
}

export function getTopUsedToolsSnapshot(): UsageEntry[] {
  return getTopUsedTools(3);
}

export function subscribeToUsage(onChange: () => void) {
  if (!isBrowser()) return () => undefined;
  const handler = () => onChange();
  window.addEventListener("toolsly:usage-changed", handler);
  return () => window.removeEventListener("toolsly:usage-changed", handler);
}

export const USAGE_SERVER_SNAPSHOT: UsageEntry[] = EMPTY_TOP;
