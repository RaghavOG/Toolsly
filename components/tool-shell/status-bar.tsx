"use client";

import { cn } from "@/lib/utils";

export type StatusBarSection = {
  label: string;
  value: string;
  tone?: "default" | "success" | "error" | "muted";
};

type StatusBarProps = {
  left: StatusBarSection[];
  right: StatusBarSection[];
  className?: string;
};

const toneClass = {
  default: "text-foreground",
  success: "text-emerald-400",
  error: "text-red-400",
  muted: "text-muted-foreground",
} as const;

export function StatusBar({ left, right, className }: StatusBarProps) {
  return (
    <footer
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-[#0b0f14]/90 px-3 py-2 text-xs",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-4">
        {left.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span className="text-muted-foreground">{item.label}</span>
            <span className={cn("font-mono", toneClass[item.tone ?? "default"])}>{item.value}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {right.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span className="text-muted-foreground">{item.label}</span>
            <span className={cn("font-mono", toneClass[item.tone ?? "default"])}>{item.value}</span>
          </div>
        ))}
      </div>
    </footer>
  );
}
