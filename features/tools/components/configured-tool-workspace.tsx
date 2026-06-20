"use client";

import { Braces } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";

export function ConfiguredToolWorkspace({ tool }: { tool: ToolDefinition }) {
  return (
    <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-border bg-muted/20 p-8 text-muted-foreground">
      <div className="text-center">
        <Braces className="mx-auto mb-3 size-8 opacity-50" />
        <p>This tool workspace is coming soon.</p>
        <p className="mt-1 text-xs opacity-70">{tool.slug}</p>
      </div>
    </div>
  );
}
