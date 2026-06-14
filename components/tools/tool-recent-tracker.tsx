"use client";

import { useEffect } from "react";
import { useRecents } from "@/features/tools/hooks/use-tool-preferences";
import { trackToolUsage } from "@/lib/storage/usage-stats";

export function ToolRecentTracker({ slug }: { slug: string }) {
  const { trackRecent } = useRecents();

  useEffect(() => {
    trackRecent(slug);
    trackToolUsage(slug);
  }, [slug, trackRecent]);

  return null;
}
