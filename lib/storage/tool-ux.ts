import { getStorageKey, isBrowser } from "@/lib/storage/keys";

const TOOL_STATE_PREFIX = getStorageKey("tool-state:");
const UX_KEY = getStorageKey("ux-preferences");

export type PersistedToolState = {
  input?: string;
  secondaryInput?: string;
  mode?: "encode" | "decode";
  generatedValue?: string;
};

type UxPreferences = {
  autoCopy: boolean;
};

const DEFAULT_UX: UxPreferences = { autoCopy: false };

let uxCache: UxPreferences = DEFAULT_UX;
let uxRaw = "";

function toolKey(slug: string) {
  return `${TOOL_STATE_PREFIX}${slug}`;
}

export function getToolState(slug: string): PersistedToolState | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(toolKey(slug));
    return raw ? (JSON.parse(raw) as PersistedToolState) : null;
  } catch {
    return null;
  }
}

export function setToolState(slug: string, state: PersistedToolState) {
  if (!isBrowser()) return;
  const hasContent = Boolean(
    state.input || state.secondaryInput || state.generatedValue || state.mode,
  );
  if (!hasContent) {
    localStorage.removeItem(toolKey(slug));
    return;
  }
  localStorage.setItem(toolKey(slug), JSON.stringify(state));
}

export function clearToolState(slug: string) {
  if (!isBrowser()) return;
  localStorage.removeItem(toolKey(slug));
}

function readUx(): UxPreferences {
  if (!isBrowser()) return DEFAULT_UX;
  const raw = localStorage.getItem(UX_KEY) ?? "";
  if (raw === uxRaw) return uxCache;
  uxRaw = raw;
  if (!raw) {
    uxCache = DEFAULT_UX;
    return uxCache;
  }
  try {
    uxCache = { ...DEFAULT_UX, ...(JSON.parse(raw) as Partial<UxPreferences>) };
  } catch {
    uxCache = DEFAULT_UX;
  }
  return uxCache;
}

export function getAutoCopy(): boolean {
  return readUx().autoCopy;
}

export function setAutoCopy(enabled: boolean) {
  if (!isBrowser()) return;
  const next = { ...readUx(), autoCopy: enabled };
  const raw = JSON.stringify(next);
  localStorage.setItem(UX_KEY, raw);
  uxRaw = raw;
  uxCache = next;
  window.dispatchEvent(new CustomEvent("toolsly:ux-changed"));
}

export function subscribeToUx(onChange: () => void) {
  if (!isBrowser()) return () => undefined;
  const handler = () => onChange();
  window.addEventListener("toolsly:ux-changed", handler);
  return () => window.removeEventListener("toolsly:ux-changed", handler);
}

export const UX_SERVER_SNAPSHOT = DEFAULT_UX;
