"use client";

import type { ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { cn } from "@/lib/utils";

type SplitViewProps = {
  left: ReactNode;
  right: ReactNode;
  className?: string;
  defaultLayout?: { left: number; right: number };
};

export function SplitView({
  left,
  right,
  className,
  defaultLayout = { left: 50, right: 50 },
}: SplitViewProps) {
  return (
    <Group
      orientation="horizontal"
      className={cn("flex h-full min-h-[min(70vh,640px)] w-full", className)}
      defaultLayout={{ left: defaultLayout.left, right: defaultLayout.right }}
    >
      <Panel id="left" defaultSize={defaultLayout.left} minSize={25} className="min-h-0 min-w-0">
        <div className="flex h-full flex-col pr-0 lg:pr-2">{left}</div>
      </Panel>

      <Separator
        className={cn(
          "group relative mx-1 w-1 shrink-0 rounded-full bg-border/60 transition-colors",
          "hover:bg-primary/40 data-[separator=active]:bg-primary/60",
        )}
      >
        <div className="absolute top-1/2 left-1/2 z-10 flex h-8 w-3 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-data-[separator=active]:opacity-100">
          <div className="h-3 w-0.5 rounded-full bg-muted-foreground/60" />
        </div>
      </Separator>

      <Panel id="right" defaultSize={defaultLayout.right} minSize={25} className="min-h-0 min-w-0">
        <div className="flex h-full flex-col pl-0 lg:pl-2">{right}</div>
      </Panel>
    </Group>
  );
}
