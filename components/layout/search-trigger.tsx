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
        "group flex w-full items-center gap-3 rounded-lg border border-border bg-bg-secondary text-left transition-colors",
        "hover:border-accent/40 hover:bg-bg-tertiary",
        variant === "header" && "h-9 flex-1 max-w-md px-3",
        variant === "hero" && "h-14 px-5 shadow-sm",
        className,
      )}
    >
      <svg
        className="shrink-0 text-text-muted"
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
          "flex-1 text-text-muted",
          variant === "hero" ? "text-base" : "text-sm",
        )}
      >
        Search tools… type a name or press{" "}
        <span className="font-mono text-text-secondary">/</span>
      </span>
      <kbd className="hidden rounded border border-border bg-bg-primary px-2 py-1 font-mono text-[11px] text-text-muted sm:inline">
        {shortcut}
      </kbd>
    </button>
  );
}
