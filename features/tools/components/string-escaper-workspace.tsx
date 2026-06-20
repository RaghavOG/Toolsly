"use client";

import { useMemo, useState } from "react";
import { Type } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { escapeJavaScriptString, unescapeJavaScriptString } from "@/features/tools/logic/code-formatters";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { WorkspaceToolbarActions } from "@/components/tool-shell/workspace-toolbar-actions";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = 'Hello "world"\nNew line';

function highlightEscapes(text: string) {
  const parts = text.split(/(\\[nrtbfv'"\\]|\\u[0-9a-fA-F]{4})/g);
  return parts.map((part, i) =>
    part.startsWith("\\") ? (
      <span key={i} className="font-semibold text-amber-400">{part}</span>
    ) : (
      <span key={i} className="text-emerald-300">{part}</span>
    ),
  );
}

export function StringEscaperWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode, generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(
    () => (mode === "encode" ? escapeJavaScriptString(input) : unescapeJavaScriptString(input)),
    [input, mode],
  );
  const output = result.error ? "" : result.output;

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Type className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<WorkspaceToolbarActions tool={tool} output={output} onClear={() => setInput("")} />} />}
      statusBar={<StatusBar left={[{ label: "Mode", value: mode === "encode" ? "Escape" : "Unescape", tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Ready ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="flex flex-col gap-3">
        <div className="flex gap-1">
          {(["encode", "decode"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} className={cn("rounded-md px-3 py-1.5 text-xs font-medium capitalize", mode === m ? "bg-indigo-600 text-white" : "bg-muted/60 text-muted-foreground")}>{m === "encode" ? "Escape" : "Unescape"}</button>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Input</p>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[280px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-indigo-400">Output</p>
            {result.error ? <p className="text-destructive">{result.error}</p> : (
              <pre className="min-h-[280px] overflow-auto rounded-xl border border-indigo-500/30 bg-[#0d1117] p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap">{highlightEscapes(output)}</pre>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
