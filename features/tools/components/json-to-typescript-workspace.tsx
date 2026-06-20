"use client";

import { useMemo, useState } from "react";
import { Braces } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { jsonToTypeScript } from "@/features/tools/logic/json-to-typescript";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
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

export function JsonToTypescriptWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  const [rootName, setRootName] = useState("Root");
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => jsonToTypeScript(input, rootName), [input, rootName]);
  const output = result.error ? "" : result.output;

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Braces className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<WorkspaceToolbarActions tool={tool} output={output} onClear={() => { setInput(SAMPLE); setRootName("Root"); }} clearLabel="Reset" downloadFilename="types.ts" />} />}
      statusBar={<StatusBar left={[{ label: "Root type", value: rootName, tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Generated ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Root name</span>
          <input value={rootName} onChange={(e) => setRootName(e.target.value)} className="w-32 rounded border border-border/60 bg-card px-2 py-1 font-mono text-sm" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">JSON</p>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[300px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-sky-400">TypeScript</p>
            {result.error ? <p className="text-destructive">{result.error}</p> : (
              <pre className="min-h-[300px] overflow-auto rounded-xl border border-sky-500/30 bg-[#0d1117] p-3 font-mono text-sm text-sky-300 whitespace-pre-wrap">{output}</pre>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
