"use client";

import Link from "next/link";
import type { ToolDefinition } from "@/features/tools/types";
import { toolMap } from "@/features/tools/registry";
import { useFavorites, useRecents } from "@/features/tools/hooks/use-tool-preferences";
import { FavoriteButton } from "@/components/tools/favorite-button";
import { cn } from "@/lib/utils/cn";

function ToolQuickList({
  title,
  icon,
  slugs,
  emptyMessage,
}: {
  title: string;
  icon: string;
  slugs: string[];
  emptyMessage: string;
}) {
  const tools = slugs.map((slug) => toolMap[slug]).filter(Boolean) as ToolDefinition[];

  return (
    <div className="rounded-xl border border-border bg-bg-secondary p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-base" aria-hidden>
          {icon}
        </span>
        <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      </div>

      {tools.length === 0 ? (
        <p className="text-sm text-text-muted">{emptyMessage}</p>
      ) : (
        <ul className="space-y-1">
          {tools.map((tool) => (
            <li key={tool.id}>
              {tool.status === "available" ? (
                <Link
                  href={`/tools/${tool.slug}`}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-2 py-2 text-sm",
                    "text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary",
                  )}
                >
                  <span className="truncate">{tool.name}</span>
                  <FavoriteButton slug={tool.slug} size="sm" />
                </Link>
              ) : (
                <div className="flex items-center justify-between rounded-lg px-2 py-2 text-sm text-text-muted">
                  <span className="truncate">{tool.name}</span>
                  <span className="text-[10px] uppercase">Soon</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function RecentFavoritesSection() {
  const { slugs: recentSlugs } = useRecents();
  const { slugs: favoriteSlugs } = useFavorites();

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <ToolQuickList
        title="Recently used"
        icon="🕓"
        slugs={recentSlugs.slice(0, 5)}
        emptyMessage="Open a tool — it will appear here."
      />
      <ToolQuickList
        title="Favorites"
        icon="⭐"
        slugs={favoriteSlugs}
        emptyMessage="Star a tool to pin it here."
      />
    </div>
  );
}
