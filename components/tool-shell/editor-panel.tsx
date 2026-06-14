"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type EditorPanelProps = {
  label: string;
  hint?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function EditorPanel({ label, hint, actions, children, className }: EditorPanelProps) {
  return (
    <section className={cn("flex h-full min-h-0 flex-col", className)}>
      <header className="mb-2 flex shrink-0 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="text-sm font-medium text-foreground">{label}</h3>
          {hint ? (
            <span className="truncate rounded-md bg-muted/60 px-2 py-0.5 text-xs text-muted-foreground">
              {hint}
            </span>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
      </header>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}
