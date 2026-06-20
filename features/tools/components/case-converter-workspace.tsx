"use client";

import { useMemo, useState } from "react";
import { CaseSensitive, Copy, Eraser } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { convertCase, type CaseMode } from "@/features/tools/logic/text-transforms";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const MODES: { id: CaseMode; label: string }[] = [
  { id: "lower", label: "lower" },
  { id: "upper", label: "UPPER" },
  { id: "title", label: "Title" },
  { id: "sentence", label: "Sentence" },
  { id: "camel", label: "camelCase" },
  { id: "pascal", label: "PascalCase" },
  { id: "snake", label: "snake_case" },
  { id: "kebab", label: "kebab-case" },
];

export function CaseConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState("Hello World from Toolsly");
  const [mode, setMode] = useState<CaseMode>("camel");
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const output = useMemo(() => (input.trim() ? convertCase(input, mode).output : ""), [input, mode]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<CaseSensitive className="size-5" />}
          breadcrumb={toolBreadcrumb(tool)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => { if (output) { void navigator.clipboard.writeText(output); toast.success("Copied"); } }} disabled={!output}><Copy className="size-3.5" />Copy</Button>
              <Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button>
            </>
          }
        />
      }
      statusBar={<StatusBar left={[{ label: "Mode", value: mode, tone: "muted" }]} right={[{ label: "Status", value: output ? "Live ✓" : "Waiting", tone: output ? "success" : "muted" }]} />}
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <button key={m.id} type="button" onClick={() => setMode(m.id)}
              className={cn("rounded-md px-2.5 py-1 text-xs font-medium", mode === m.id ? "bg-violet-600 text-white" : "bg-muted/60 text-muted-foreground hover:text-foreground")}>
              {m.label}
            </button>
          ))}
        </div>
        <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={4}
          className="w-full resize-y rounded-xl border border-border/60 bg-[#0d1117] p-4 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30" />
        <div className="rounded-xl border border-violet-500/30 bg-gradient-to-b from-violet-500/10 to-card px-6 py-8 text-center">
          <p className="break-all font-mono text-2xl text-violet-300">{output || "…"}</p>
        </div>
      </div>
    </ToolLayout>
  );
}
