"use client";

import { useEffect, useState } from "react";
import { Command } from "cmdk";
import type { ToolDefinition } from "@/features/tools/types";
import { toolCategoryMap } from "@/features/tools/registry";
import { searchTools } from "@/features/tools/registry/tools";
import { looksLikeNaturalLanguage, resolveNaturalLanguage } from "@/lib/intelligence/nl-router";
import { toolMap } from "@/features/tools/registry";
import { useShortcutLabel } from "@/lib/hooks/use-platform-shortcut";
import { cn } from "@/lib/utils/cn";

type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tools: ToolDefinition[];
  recentTools: ToolDefinition[];
  favoriteTools: ToolDefinition[];
  onSelect: (slug: string) => void;
};

function ToolCommandItem({
  tool,
  onSelect,
}: {
  tool: ToolDefinition;
  onSelect: (slug: string) => void;
}) {
  const category = toolCategoryMap[tool.category];
  const isComingSoon = tool.status === "coming-soon";

  return (
    <Command.Item
      value={`${tool.name} ${tool.slug} ${tool.tags.join(" ")} ${tool.keywords.join(" ")}`}
      disabled={isComingSoon}
      onSelect={() => onSelect(tool.slug)}
      className={cn(
        "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5",
        "aria-selected:bg-accent-soft aria-selected:text-text-primary",
        "data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50",
      )}
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-text-primary">{tool.name}</p>
        <p className="truncate text-xs text-text-muted">{tool.description}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {isComingSoon ? (
          <span className="rounded-full bg-bg-tertiary px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-text-muted">
            Soon
          </span>
        ) : null}
        <span className="text-xs text-text-muted">{category.name}</span>
      </div>
    </Command.Item>
  );
}

export function CommandPalette({
  open,
  onOpenChange,
  tools,
  recentTools,
  favoriteTools,
  onSelect,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const shortcut = useShortcutLabel();

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const filteredTools = query ? searchTools(query) : [];
  const nlRoute = query && looksLikeNaturalLanguage(query) ? resolveNaturalLanguage(query) : null;
  const nlTool = nlRoute ? toolMap[nlRoute.slug] : null;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      <button
        type="button"
        aria-label="Close command palette"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />
      <div className="pointer-events-none relative flex min-h-full items-start justify-center p-4 pt-[12vh] sm:pt-[15vh]">
        <Command
          className={cn(
            "pointer-events-auto w-full max-w-xl overflow-hidden rounded-xl border border-border",
            "bg-bg-primary shadow-2xl",
          )}
          shouldFilter={false}
        >
          <div className="flex items-center gap-3 border-b border-border px-4">
            <svg
              className="shrink-0 text-text-muted"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder='Search tools… try "json" or "base64"'
              className="h-12 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
              autoFocus
            />
            <kbd className="hidden rounded border border-border bg-bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-text-muted sm:inline">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[min(360px,50vh)] overflow-y-auto p-2">
            <Command.Empty className="px-3 py-8 text-center text-sm text-text-muted">
              No tools found.
            </Command.Empty>

            {query ? (
              <>
                {nlTool ? (
                  <Command.Group
                    heading="Natural language"
                    className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-text-muted"
                  >
                    <ToolCommandItem tool={nlTool} onSelect={onSelect} />
                  </Command.Group>
                ) : null}
                <Command.Group
                  heading="Results"
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-text-muted"
                >
                  {filteredTools.map((tool) => (
                    <ToolCommandItem key={tool.id} tool={tool} onSelect={onSelect} />
                  ))}
                </Command.Group>
              </>
            ) : (
              <>
                {favoriteTools.length > 0 ? (
                  <Command.Group
                    heading="Favorites"
                    className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-text-muted"
                  >
                    {favoriteTools.map((tool) => (
                      <ToolCommandItem key={tool.id} tool={tool} onSelect={onSelect} />
                    ))}
                  </Command.Group>
                ) : null}

                {recentTools.length > 0 ? (
                  <Command.Group
                    heading="Recent"
                    className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-text-muted"
                  >
                    {recentTools.map((tool) => (
                      <ToolCommandItem key={tool.id} tool={tool} onSelect={onSelect} />
                    ))}
                  </Command.Group>
                ) : null}

                <Command.Group
                  heading="All tools"
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-text-muted"
                >
                  {tools.map((tool) => (
                    <ToolCommandItem key={tool.id} tool={tool} onSelect={onSelect} />
                  ))}
                </Command.Group>
              </>
            )}
          </Command.List>

          <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[11px] text-text-muted">
            <span>↑↓ navigate · Enter open</span>
            <span>/ or {shortcut} to open</span>
          </div>
        </Command>
      </div>
    </div>
  );
}
