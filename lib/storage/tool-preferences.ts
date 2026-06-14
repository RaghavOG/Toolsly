import { getStorageKey, isBrowser } from "@/lib/storage/keys";

const RECENTS_KEY = getStorageKey("recents");
const FAVORITES_KEY = getStorageKey("favorites");

export const MAX_RECENTS = 10;

const EMPTY_LIST: string[] = [];

const recentsStore = { raw: "", list: EMPTY_LIST as string[] };
const favoritesStore = { raw: "", list: EMPTY_LIST as string[] };

function parseList(raw: string | null): string[] {
  if (!raw) return EMPTY_LIST;
  try {
    const parsed = JSON.parse(raw) as unknown;
    const list = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
    return list.length > 0 ? list : EMPTY_LIST;
  } catch {
    return EMPTY_LIST;
  }
}

function readListCached(key: string, cache: { raw: string; list: string[] }): string[] {
  if (!isBrowser()) return EMPTY_LIST;
  const raw = localStorage.getItem(key) ?? "";
  if (raw === cache.raw) return cache.list;
  cache.raw = raw;
  cache.list = parseList(raw || null);
  return cache.list;
}

function writeList(key: string, items: string[], cache: { raw: string; list: string[] }) {
  if (!isBrowser()) return;
  const raw = JSON.stringify(items);
  localStorage.setItem(key, raw);
  cache.raw = raw;
  cache.list = items.length > 0 ? items : EMPTY_LIST;
}

export function getRecents(): string[] {
  return readListCached(RECENTS_KEY, recentsStore);
}

export function getRecentsSnapshot(): string[] {
  return getRecents();
}

export function addRecent(slug: string) {
  const next = [slug, ...getRecents().filter((item) => item !== slug)].slice(0, MAX_RECENTS);
  writeList(RECENTS_KEY, next, recentsStore);
  window.dispatchEvent(new CustomEvent("toolsly:recents-changed"));
}

export function getFavorites(): string[] {
  return readListCached(FAVORITES_KEY, favoritesStore);
}

export function getFavoritesSnapshot(): string[] {
  return getFavorites();
}

export function isFavorite(slug: string): boolean {
  return getFavorites().includes(slug);
}

export function toggleFavorite(slug: string): boolean {
  const current = getFavorites();
  const exists = current.includes(slug);
  const next = exists ? current.filter((item) => item !== slug) : [slug, ...current];
  writeList(FAVORITES_KEY, next, favoritesStore);
  window.dispatchEvent(new CustomEvent("toolsly:favorites-changed"));
  return !exists;
}

export function subscribeToPreferences(onChange: () => void) {
  if (!isBrowser()) return () => undefined;
  const handler = () => onChange();
  window.addEventListener("toolsly:recents-changed", handler);
  window.addEventListener("toolsly:favorites-changed", handler);
  return () => {
    window.removeEventListener("toolsly:recents-changed", handler);
    window.removeEventListener("toolsly:favorites-changed", handler);
  };
}

export const PREFERENCES_SERVER_SNAPSHOT: string[] = EMPTY_LIST;
