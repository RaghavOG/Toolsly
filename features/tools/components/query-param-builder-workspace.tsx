"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, Route } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { parseQueryParamsStructured } from "@/features/tools/logic/network-tools";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = "q=hello world\npage=1\nsort=desc";

export function QueryParamBuilderWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const parsed = useMemo(() => parseQueryParamsStructured(input), [input]);

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Route className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button>} />}
      statusBar={<StatusBar left={[{ label: "Params", value: String(parsed.pairs.length), tone: "muted" }]} right={[{ label: "Status", value: parsed.query ? "Built ✓" : "Enter key=value lines", tone: parsed.query ? "success" : "muted" }]} />}
    >
      <div className="mx-auto grid max-w-2xl gap-4">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="key=value per line"
          className="min-h-[160px] w-full rounded-xl border border-sky-500/30 bg-[#0d1117] p-4 font-mono text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/30" />
        {parsed.query ? <CopyChip label="Query string" value={parsed.query} /> : null}
        {parsed.pairs.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {parsed.pairs.map(([k, v]) => (
              <span key={`${k}-${v}`} className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-card px-2.5 py-1 text-xs font-mono">
                <span className="text-cyan-400">{k}</span><span className="text-muted-foreground">=</span><span className="text-emerald-400">{v || '""'}</span>
                <button type="button" className="ml-1 text-muted-foreground hover:text-foreground" onClick={() => { void navigator.clipboard.writeText(`${k}=${v}`); toast.success("Copied"); }}><Copy className="size-3" /></button>
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </ToolLayout>
  );
}
