"use client";

import { useSyncExternalStore } from "react";
import { getAutoCopy, subscribeToUx, UX_SERVER_SNAPSHOT } from "@/lib/storage/tool-ux";

export function useAutoCopy() {
  return useSyncExternalStore(
    subscribeToUx,
    getAutoCopy,
    () => UX_SERVER_SNAPSHOT.autoCopy,
  );
}
