"use client";

import { useFavorites } from "@/features/tools/hooks/use-tool-preferences";
import { cn } from "@/lib/utils/cn";

type FavoriteButtonProps = {
  slug: string;
  className?: string;
  size?: "sm" | "md";
};

export function FavoriteButton({ slug, className, size = "md" }: FavoriteButtonProps) {
  const { toggle, isFavorite } = useFavorites();
  const active = isFavorite(slug);

  return (
    <button
      type="button"
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle(slug);
      }}
      className={cn(
        "inline-flex items-center justify-center rounded-lg border border-border transition-colors",
        "hover:border-accent/40 hover:bg-accent-soft",
        active && "border-accent/40 bg-accent-soft text-accent",
        size === "sm" ? "h-7 w-7" : "h-9 w-9",
        className,
      )}
    >
      <svg
        width={size === "sm" ? 14 : 16}
        height={size === "sm" ? 14 : 16}
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        aria-hidden
      >
        <path
          d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
