"use client";

import { useMemo, useState } from "react";
import { Binary, Eraser } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { parseNumberBases } from "@/features/tools/logic/code-formatters";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const BASES = [
  { key: 10 as const, label: "Dec", color: "text-sky-300 border-sky-500/30" },
  { key: 2 as const, label: "Bin", color: "text-emerald-300 border-emerald-500/30" },
  { key: 8 as const, label: "Oct", color: "text-amber-300 border-amber-500/30" },
  { key: 16 as const, label: "Hex", color: "text-violet-300 border-violet-500/30" },
];

export function NumberBaseConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState("255");
  const [fromBase, setFromBase] = useState<2 | 8 | 10 | 16>(10);

  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const parsed = useMemo(() => parseNumberBases(input, fromBase), [fromBase, input]);

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Binary className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button>} />}
      statusBar={<StatusBar left={[{ label: "From", value: `base ${fromBase}`, tone: "muted" }]} right={[{ label: "Status", value: !input.trim() ? "Waiting" : parsed ? "Converted ✓" : "Error", tone: !input.trim() ? "muted" : parsed ? "success" : "error" }]} />}
    >
      <div className="mx-auto flex max-w-xl flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {BASES.map((b) => (
            <button key={b.key} type="button" onClick={() => setFromBase(b.key)} className={cn("rounded-md px-3 py-1.5 text-xs font-medium", fromBase === b.key ? "bg-violet-600 text-white" : "bg-muted/60 text-muted-foreground")}>{b.label}</button>
          ))}
        </div>
        <Input value={input} onChange={(e) => setInput(e.target.value)} className="h-12 font-mono text-lg" placeholder="Enter number" />
        {!input.trim() ? null : !parsed ? <p className="text-destructive">Invalid number for selected base.</p> : (
          <div className="grid gap-3">
            {BASES.filter((b) => b.key !== fromBase).map((b) => {
              const val = parsed[b.key];
              return (
                <div key={b.key} className={cn("rounded-xl border bg-[#0d1117] px-4 py-3", b.color)}>
                  <p className="text-[10px] uppercase tracking-wide opacity-70">{b.label}</p>
                  <p className="mt-1 break-all font-mono text-lg">{val}</p>
                  <CopyChip label={`Copy ${b.label}`} value={val} className="mt-2" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
