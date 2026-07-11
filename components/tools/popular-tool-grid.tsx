"use client";

import Link from "next/link";
import type { ToolDefinition } from "@/features/tools/types";
import { FavoriteButton } from "@/components/tools/favorite-button";
import { getToolIcon } from "@/lib/design/tool-icons";
import { cn } from "@/lib/utils";

type PopularToolTileProps = {
  tool: ToolDefinition;
};

export function PopularToolTile({ tool }: PopularToolTileProps) {
  const isAvailable = tool.status === "available";
  const Icon = getToolIcon(tool.slug);

  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <Icon className="size-4" />
        </span>
        <FavoriteButton slug={tool.slug} size="sm" />
      </div>
      <p className="mt-3.5 text-sm font-medium leading-snug tracking-tight text-foreground">
        {tool.name}
      </p>
      {!isAvailable ? (
        <span className="mt-1 inline-block font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
          Soon
        </span>
      ) : (
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {tool.description}
        </p>
      )}
    </>
  );

  const className = cn(
    "tool-tile flex h-full flex-col rounded-2xl border border-border bg-card/90 p-3.5 backdrop-blur-sm",
    isAvailable ? "hover:border-accent/30 hover:bg-accent-soft/15" : "opacity-50",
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
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
      {tools.map((tool) => (
        <PopularToolTile key={tool.id} tool={tool} />
      ))}
    </div>
  );
}
