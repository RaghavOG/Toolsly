"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  addRecent,
  getFavoritesSnapshot,
  getRecentsSnapshot,
  PREFERENCES_SERVER_SNAPSHOT,
  subscribeToPreferences,
  toggleFavorite,
} from "@/lib/storage/tool-preferences";

export function useRecents() {
  const slugs = useSyncExternalStore(
    subscribeToPreferences,
    getRecentsSnapshot,
    () => PREFERENCES_SERVER_SNAPSHOT,
  );
  const trackRecent = useCallback((slug: string) => addRecent(slug), []);
  return { slugs, trackRecent };
}

export function useFavorites() {
  const slugs = useSyncExternalStore(
    subscribeToPreferences,
    getFavoritesSnapshot,
    () => PREFERENCES_SERVER_SNAPSHOT,
  );
  const toggle = useCallback((slug: string) => toggleFavorite(slug), []);
  return {
    slugs,
    toggle,
    isFavorite: (slug: string) => slugs.includes(slug),
  };
}
