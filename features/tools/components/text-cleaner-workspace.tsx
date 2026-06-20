"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, Undo2 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { cleanText, type TextCleanMode } from "@/features/tools/logic/text-cleanup";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const MODES: { id: TextCleanMode; label: string }[] = [
  { id: "trim", label: "Trim lines" },
  { id: "remove-blank", label: "Remove blanks" },
  { id: "collapse", label: "Collapse spaces" },
  { id: "normalize", label: "Normalize" },
];

export function TextCleanerWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState("  Hello world  \n\n  Second line  \twith tabs");
  const [mode, setMode] = useState<TextCleanMode>("trim");
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => cleanText(input, mode), [input, mode]);
  const output = result.error ? "" : result.output;

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Undo2 className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<><Button variant="outline" size="sm" onClick={() => output && navigator.clipboard.writeText(output)} disabled={!output}><Copy className="size-3.5" />Copy</Button>
          <Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button></>} />}
      statusBar={<StatusBar left={[{ label: "Mode", value: mode, tone: "muted" }]} right={[{ label: "Status", value: output ? "Cleaned ✓" : "Waiting", tone: output ? "success" : "muted" }]} />}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-1">{MODES.map((m) => (
          <button key={m.id} type="button" onClick={() => setMode(m.id)} className={cn("rounded px-2.5 py-1 text-xs font-medium", mode === m.id ? "bg-teal-600 text-white" : "bg-muted/60 text-muted-foreground")}>{m.label}</button>
        ))}</div>
        <div className="grid gap-4 lg:grid-cols-2">
          <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[280px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
          <pre className="min-h-[280px] overflow-auto rounded-xl border border-teal-500/30 bg-[#0d1117] p-3 font-mono text-sm text-teal-300 whitespace-pre-wrap">{output}</pre>
        </div>
      </div>
    </ToolLayout>
  );
}
