"use client";

import { useSyncExternalStore } from "react";
import { toolMap } from "@/features/tools/registry";
import { getTopUsedToolsSnapshot, subscribeToUsage, USAGE_SERVER_SNAPSHOT } from "@/lib/storage/usage-stats";

export function UsageInsights() {
  const topUsed = useSyncExternalStore(
    subscribeToUsage,
    getTopUsedToolsSnapshot,
    () => USAGE_SERVER_SNAPSHOT,
  );

  if (topUsed.length === 0) return null;

  return (
    <div className="rounded-xl border border-border bg-bg-secondary p-4">
      <div className="mb-3 flex items-center gap-2">
        <span aria-hidden>📊</span>
        <h3 className="text-sm font-semibold text-text-primary">Usage insights</h3>
      </div>
      <ul className="space-y-2">
        {topUsed.map(({ slug, count }) => {
          const tool = toolMap[slug];
          if (!tool) return null;
          return (
            <li key={slug} className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">{tool.name}</span>
              <span className="font-mono text-xs text-text-muted">{count}×</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
