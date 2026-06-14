"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => undefined;
  const media = window.matchMedia("(max-width: 768px)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getIsMac(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform);
}

export function useModKeyLabel(): string {
  return useSyncExternalStore(subscribe, getIsMac, () => false) ? "⌘" : "Ctrl";
}

export function useShortcutLabel(): string {
  const mod = useModKeyLabel();
  return `${mod}K`;
}
