"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, ListOrdered } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { transformLines, type LineSortMode } from "@/features/tools/logic/line-ops";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const MODES: { id: LineSortMode; label: string }[] = [
  { id: "asc", label: "A→Z" },
  { id: "desc", label: "Z→A" },
  { id: "reverse", label: "Reverse" },
  { id: "dedupe", label: "Dedupe" },
  { id: "shuffle", label: "Shuffle" },
];

export function LineSorterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState("zebra\napple\nbanana\napple");
  const [mode, setMode] = useState<LineSortMode>("asc");
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const output = useMemo(() => (input.trim() ? transformLines(input, mode).output : ""), [input, mode]);
  const lines = output ? output.split("\n") : [];

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<ListOrdered className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<><Button variant="outline" size="sm" onClick={() => output && navigator.clipboard.writeText(output)} disabled={!output}><Copy className="size-3.5" />Copy</Button>
          <Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button></>} />}
      statusBar={<StatusBar left={[{ label: "Lines", value: String(lines.length), tone: "muted" }]} right={[{ label: "Status", value: output ? "Done ✓" : "Waiting", tone: output ? "success" : "muted" }]} />}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex flex-wrap gap-1">{MODES.map((m) => (
            <button key={m.id} type="button" onClick={() => setMode(m.id)} className={cn("rounded px-2 py-1 text-xs font-medium", mode === m.id ? "bg-cyan-600 text-white" : "bg-muted/60 text-muted-foreground")}>{m.label}</button>
          ))}</div>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[300px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
        </div>
        <div className="rounded-xl border border-cyan-500/25 bg-[#0d1117] p-2 font-mono text-sm">
          {lines.map((line, i) => (
            <div key={`${i}-${line}`} className="flex gap-3 border-b border-border/20 px-2 py-1 last:border-0">
              <span className="w-6 shrink-0 text-right text-xs text-muted-foreground">{i + 1}</span>
              <span className="text-cyan-300">{line}</span>
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}
