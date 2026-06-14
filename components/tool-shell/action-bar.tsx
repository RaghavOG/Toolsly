"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ActionBarItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  active?: boolean;
  onClick?: () => void;
};

type ActionBarProps = {
  items: ActionBarItem[];
  trailing?: ReactNode;
  className?: string;
};

export function ActionBar({ items, trailing, className }: ActionBarProps) {
  if (items.length === 0 && !trailing) return null;

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      {items.length > 0 ? (
        <div className="segmented-control">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                item.active
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      ) : (
        <div />
      )}
      {trailing ? <div className="flex flex-wrap items-center gap-4">{trailing}</div> : null}
    </div>
  );
}
