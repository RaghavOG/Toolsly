"use client";

import { useMemo, useState } from "react";
import { FileCode2 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { formatYaml } from "@/features/tools/logic/yaml-ops";
import { JsonHighlight } from "@/components/tool-shell/syntax-highlight";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { WorkspaceToolbarActions } from "@/components/tool-shell/workspace-toolbar-actions";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = "name: Toolsly\nversion: 1.0.0\nfeatures:\n  - json\n  - base64";

const MODES = [
  { id: "format" as const, label: "Format" },
  { id: "minify" as const, label: "Minify" },
  { id: "to-json" as const, label: "→ JSON" },
];

function highlightYaml(code: string) {
  return code.split("\n").map((line, li) => {
    const key = line.match(/^(\s*[\w-]+):/);
    return (
      <div key={li}>
        {key ? (
          <>
            <span className="text-cyan-400">{key[1]}:</span>
            <span className="text-emerald-300">{line.slice(key[0].length)}</span>
          </>
        ) : line.trim().startsWith("-") ? (
          <span className="text-amber-300">{line}</span>
        ) : (
          <span className="text-slate-300">{line}</span>
        )}
      </div>
    );
  });
}

export function YamlFormatterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  const [mode, setMode] = useState<"format" | "minify" | "to-json">("format");
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => formatYaml(input, mode), [input, mode]);
  const output = result.error ? "" : result.output;

  let parsed: unknown = null;
  if (mode === "to-json" && output) { try { parsed = JSON.parse(output); } catch { /* */ } }

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<FileCode2 className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<WorkspaceToolbarActions tool={tool} output={output} onClear={() => setInput("")} />} />}
      statusBar={<StatusBar left={[{ label: "Mode", value: MODES.find((m) => m.id === mode)?.label ?? mode, tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Done ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-1">{MODES.map((m) => (
          <button key={m.id} type="button" onClick={() => setMode(m.id)} className={cn("rounded px-2.5 py-1 text-xs font-medium", mode === m.id ? "bg-teal-600 text-white" : "bg-muted/60 text-muted-foreground")}>{m.label}</button>
        ))}</div>
        <div className="grid gap-4 lg:grid-cols-2">
          <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[320px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
          {result.error ? <p className="text-destructive">{result.error}</p> : parsed ? <JsonHighlight value={parsed} /> : (
            <pre className="min-h-[320px] overflow-auto rounded-xl border border-teal-500/30 bg-[#0d1117] p-3 font-mono text-sm leading-relaxed">{highlightYaml(output)}</pre>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
