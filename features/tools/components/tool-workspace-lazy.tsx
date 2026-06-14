"use client";

import dynamic from "next/dynamic";
import type { ToolDefinition } from "@/features/tools/types";

const JsonFormatterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/json-formatter-workspace").then((mod) => ({
      default: mod.JsonFormatterWorkspace,
    })),
  {
    loading: () => (
      <div className="flex min-h-[480px] animate-pulse flex-col gap-4 p-6">
        <div className="h-10 w-64 rounded bg-muted" />
        <div className="h-12 rounded-xl bg-muted" />
        <div className="grid flex-1 gap-4 lg:grid-cols-2">
          <div className="rounded-lg bg-muted" />
          <div className="rounded-lg bg-muted" />
        </div>
      </div>
    ),
    ssr: false,
  },
);

const ToolWorkspace = dynamic(
  () =>
    import("@/features/tools/components/tool-workspace").then((mod) => ({
      default: mod.ToolWorkspace,
    })),
  {
    loading: () => (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-32 rounded bg-bg-tertiary" />
        <div className="h-40 rounded-lg bg-bg-tertiary" />
        <div className="h-40 rounded-lg bg-bg-tertiary" />
      </div>
    ),
    ssr: false,
  },
);

export function ToolWorkspaceLazy({ tool }: { tool: ToolDefinition }) {
  if (tool.slug === "json-formatter") {
    return <JsonFormatterWorkspace tool={tool} />;
  }
  return <ToolWorkspace tool={tool} />;
}
