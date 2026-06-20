"use client";

import { useMemo, useState } from "react";
import { Braces } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { minifyJson } from "@/features/tools/logic/json-ops";
import { JsonHighlight } from "@/components/tool-shell/syntax-highlight";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatCard } from "@/components/tool-shell/tool-panels";
import { WorkspaceToolbarActions } from "@/components/tool-shell/workspace-toolbar-actions";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = `{
  "name": "Toolsly",
  "version": "1.0.0",
  "features": ["json", "base64"]
}`;

export function JsonMinifierWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => minifyJson(input), [input]);
  const output = result.error ? "" : result.output;
  const saved = input.length - (output?.length ?? 0);

  let parsed: unknown = null;
  if (output) { try { parsed = JSON.parse(output); } catch { /* */ } }

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Braces className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<WorkspaceToolbarActions tool={tool} output={output} onClear={() => setInput("")} downloadFilename="minified.json" />} />}
      statusBar={<StatusBar left={[{ label: "Before", value: `${input.length} B`, tone: "muted" }, { label: "After", value: output ? `${output.length} B` : "—", tone: "muted" }]}
        right={[{ label: "Status", value: result.error ? "Error" : output ? "Minified ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="flex flex-col gap-4">
        {output && saved > 0 ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label="Original" value={`${input.length} B`} tone="amber" />
            <StatCard label="Minified" value={`${output.length} B`} tone="emerald" />
            <StatCard label="Saved" value={`${saved} B`} tone="violet" />
          </div>
        ) : null}
        <div className="grid gap-4 lg:grid-cols-2">
          <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[280px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
          <div>
            {result.error ? <p className="text-destructive">{result.error}</p> : parsed ? <JsonHighlight value={parsed} /> : (
              <pre className="min-h-[280px] overflow-auto rounded-xl border border-emerald-500/30 bg-[#0d1117] p-3 font-mono text-sm text-emerald-300">{output}</pre>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
