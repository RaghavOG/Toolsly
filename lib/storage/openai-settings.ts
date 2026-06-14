import { getStorageKey, isBrowser } from "@/lib/storage/keys";

const OPENAI_KEY = getStorageKey("openai-api-key");
const AI_ENABLED_KEY = getStorageKey("ai-guidance-enabled");

export function getOpenAiApiKey(): string | null {
  if (!isBrowser()) return null;
  return localStorage.getItem(OPENAI_KEY);
}

export function setOpenAiApiKey(key: string) {
  if (!isBrowser()) return;
  if (key.trim()) {
    localStorage.setItem(OPENAI_KEY, key.trim());
  } else {
    localStorage.removeItem(OPENAI_KEY);
  }
  window.dispatchEvent(new CustomEvent("toolsly:ai-settings-changed"));
}

export function isAiGuidanceEnabled(): boolean {
  if (!isBrowser()) return false;
  return localStorage.getItem(AI_ENABLED_KEY) !== "false";
}

export function setAiGuidanceEnabled(enabled: boolean) {
  if (!isBrowser()) return;
  localStorage.setItem(AI_ENABLED_KEY, enabled ? "true" : "false");
  window.dispatchEvent(new CustomEvent("toolsly:ai-settings-changed"));
}

export function subscribeToAiSettings(onChange: () => void) {
  if (!isBrowser()) return () => undefined;
  const handler = () => onChange();
  window.addEventListener("toolsly:ai-settings-changed", handler);
  return () => window.removeEventListener("toolsly:ai-settings-changed", handler);
}

export function hasOpenAiConfigured(): boolean {
  return Boolean(getOpenAiApiKey());
}
