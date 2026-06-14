"use client";

import dynamic from "next/dynamic";
import type { ToolDefinition } from "@/features/tools/types";
import { availableTools } from "@/features/tools/registry";

export const WORKSPACE_TOOL_SLUGS = new Set(availableTools.map((tool) => tool.slug));

const WorkspaceSkeleton = () => (
  <div className="flex min-h-[480px] animate-pulse flex-col gap-4 p-6">
    <div className="h-10 w-64 rounded bg-muted" />
    <div className="h-12 rounded-xl bg-muted" />
    <div className="grid flex-1 gap-4 lg:grid-cols-2">
      <div className="rounded-lg bg-muted" />
      <div className="rounded-lg bg-muted" />
    </div>
  </div>
);

const JsonFormatterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/json-formatter-workspace").then((mod) => ({
      default: mod.JsonFormatterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const ConfiguredToolWorkspace = dynamic(
  () =>
    import("@/features/tools/components/configured-tool-workspace").then((mod) => ({
      default: mod.ConfiguredToolWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

export function ToolWorkspaceLazy({ tool }: { tool: ToolDefinition }) {
  if (tool.slug === "json-formatter") {
    return <JsonFormatterWorkspace tool={tool} />;
  }
  if (WORKSPACE_TOOL_SLUGS.has(tool.slug)) {
    return <ConfiguredToolWorkspace tool={tool} />;
  }
  return <ConfiguredToolWorkspace tool={tool} />;
}
