"use client";

import { useMemo, useState } from "react";
import { Table2 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { csvToJson, jsonToCsv } from "@/features/tools/logic/csv-json";
import { JsonHighlight } from "@/components/tool-shell/syntax-highlight";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { WorkspaceToolbarActions } from "@/components/tool-shell/workspace-toolbar-actions";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

type Mode = "csv-to-json" | "json-to-csv";

export function CsvJsonConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState("name,age\nAlice,30\nBob,25");
  const [mode, setMode] = useState<Mode>("csv-to-json");

  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const result = useMemo(() => (mode === "csv-to-json" ? csvToJson(input) : jsonToCsv(input)), [input, mode]);
  const output = result.error ? "" : result.output;

  let parsed: unknown = null;
  if (mode === "csv-to-json" && output) {
    try { parsed = JSON.parse(output); } catch { /* */ }
  }

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Table2 className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<WorkspaceToolbarActions tool={tool} output={output} onClear={() => setInput("")} downloadFilename={mode === "csv-to-json" ? "converted.json" : "converted.csv"} />} />}
      statusBar={<StatusBar left={[{ label: "Mode", value: mode === "csv-to-json" ? "CSV → JSON" : "JSON → CSV", tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Converted ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="flex flex-col gap-4">
        <div className="flex gap-2">
          {(["csv-to-json", "json-to-csv"] as Mode[]).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} className={cn("rounded-md px-3 py-1.5 text-xs font-medium", mode === m ? "bg-emerald-600 text-white" : "bg-muted/60 text-muted-foreground")}>
              {m === "csv-to-json" ? "CSV → JSON" : "JSON → CSV"}
            </button>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Input</p>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[280px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-emerald-500">Output</p>
            {result.error ? <p className="text-destructive">{result.error}</p> : parsed ? (
              <JsonHighlight value={parsed} />
            ) : (
              <pre className="min-h-[280px] overflow-auto rounded-xl border border-emerald-500/30 bg-[#0d1117] p-3 font-mono text-sm text-emerald-300 whitespace-pre-wrap">{output}</pre>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
