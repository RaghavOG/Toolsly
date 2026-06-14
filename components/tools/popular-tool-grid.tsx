"use client";

import Link from "next/link";
import type { ToolDefinition } from "@/features/tools/types";
import { FavoriteButton } from "@/components/tools/favorite-button";
import { cn } from "@/lib/utils/cn";

type PopularToolTileProps = {
  tool: ToolDefinition;
};

export function PopularToolTile({ tool }: PopularToolTileProps) {
  const isAvailable = tool.status === "available";
  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft font-mono text-xs font-medium text-accent">
          {tool.name.charAt(0)}
        </span>
        <FavoriteButton slug={tool.slug} size="sm" />
      </div>
      <p className="mt-3 text-sm font-semibold leading-tight text-text-primary">{tool.name}</p>
      {!isAvailable ? (
        <span className="mt-1 inline-block text-[10px] font-medium uppercase tracking-wide text-text-muted">
          Coming soon
        </span>
      ) : null}
    </>
  );

  const className = cn(
    "flex h-full flex-col rounded-xl border border-border bg-bg-secondary p-3 transition-all",
    isAvailable
      ? "hover:scale-[1.02] hover:border-accent/40 hover:shadow-sm"
      : "opacity-70",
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
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
      {tools.map((tool) => (
        <PopularToolTile key={tool.id} tool={tool} />
      ))}
    </div>
  );
}
