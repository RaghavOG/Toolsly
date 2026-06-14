const STORAGE_PREFIX = "toolsly:";

export function getStorageKey(key: string): string {
  return `${STORAGE_PREFIX}${key}`;
}

export function isBrowser(): boolean {
  return typeof window !== "undefined";
}
