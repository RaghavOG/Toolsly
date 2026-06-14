"use client";

import { cn } from "@/lib/utils/cn";

type GlobalDropOverlayProps = {
  active: boolean;
  label?: string;
};

export function GlobalDropOverlay({ active, label = "Drop to open tool" }: GlobalDropOverlayProps) {
  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-accent/10 backdrop-blur-[2px]">
      <div
        className={cn(
          "rounded-2xl border-2 border-dashed border-accent bg-bg-primary/95 px-10 py-8 text-center shadow-2xl",
        )}
      >
        <p className="text-lg font-semibold text-accent">{label}</p>
        <p className="mt-1 text-sm text-text-muted">JSON · CSV · Images</p>
      </div>
    </div>
  );
}
