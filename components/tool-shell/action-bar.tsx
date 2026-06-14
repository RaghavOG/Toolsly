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
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-[#111827]/80 p-2",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-150",
              item.active
                ? "border-primary/50 bg-primary/15 text-primary shadow-[0_0_0_1px_rgba(99,102,241,0.15)]"
                : "border-transparent bg-muted/40 text-muted-foreground hover:border-border hover:bg-muted/70 hover:text-foreground",
            )}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
      {trailing ? <div className="flex flex-wrap items-center gap-4">{trailing}</div> : null}
    </div>
  );
}
