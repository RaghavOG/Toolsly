"use client";

import Link from "next/link";
import type { ToolDefinition } from "@/features/tools/types";
import { FavoriteButton } from "@/components/tools/favorite-button";
import { cn } from "@/lib/utils";

type PopularToolTileProps = {
  tool: ToolDefinition;
};

export function PopularToolTile({ tool }: PopularToolTileProps) {
  const isAvailable = tool.status === "available";
  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-xs text-muted-foreground">{tool.name.charAt(0)}</span>
        <FavoriteButton slug={tool.slug} size="sm" />
      </div>
      <p className="mt-3 text-sm font-medium leading-snug text-foreground">{tool.name}</p>
      {!isAvailable ? (
        <span className="mt-1 inline-block font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
          Soon
        </span>
      ) : null}
    </>
  );

  const className = cn(
    "flex h-full flex-col rounded-md border border-border bg-card p-3 transition-colors",
    isAvailable ? "hover:bg-muted/30" : "opacity-50",
  );

  if (!isAvailable) {
    return <div className={className}>{content}</div>;
  }

  return (
    <Link href={`/tools/${tool.slug}`} className={className}>
      {content}
    </Link>
  );
}

type PopularToolGridProps = {
  tools: ToolDefinition[];
};

export function PopularToolGrid({ tools }: PopularToolGridProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2">
      {tools.map((tool) => (
        <PopularToolTile key={tool.id} tool={tool} />
      ))}
    </div>
  );
}
