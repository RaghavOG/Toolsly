"use client";

import { useCommandPalette } from "@/components/command-palette/command-palette-provider";
import { useShortcutLabel } from "@/lib/hooks/use-platform-shortcut";
import { cn } from "@/lib/utils/cn";

type SearchTriggerProps = {
  className?: string;
  variant?: "header" | "hero";
};

export function SearchTrigger({ className, variant = "header" }: SearchTriggerProps) {
  const { setOpen } = useCommandPalette();
  const shortcut = useShortcutLabel();

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className={cn(
        "group flex w-full items-center gap-3 rounded-lg border border-border bg-muted/40 text-left transition-colors",
        "hover:border-primary/30 hover:bg-muted/60",
        variant === "header" && "h-9 flex-1 px-3",
        variant === "hero" && "h-14 px-5 shadow-sm",
        className,
      )}
    >
      <svg
        className="shrink-0 text-muted-foreground"
        width={variant === "hero" ? 20 : 16}
        height={variant === "hero" ? 20 : 16}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
      >
        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
        <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span
        className={cn(
          "flex-1 text-muted-foreground",
          variant === "hero" ? "text-base" : "text-sm",
        )}
      >
        Search tools…{" "}
        <span className="hidden sm:inline">type a name or press </span>
        <span className="font-mono text-foreground/70">/</span>
      </span>
      <kbd className="hidden rounded border border-border bg-background px-2 py-1 font-mono text-[11px] text-muted-foreground sm:inline">
        {shortcut}
      </kbd>
    </button>
  );
}
