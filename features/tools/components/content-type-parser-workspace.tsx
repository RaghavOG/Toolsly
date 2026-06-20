"use client";

import { useMemo, useState } from "react";
import { Eraser, Globe } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { parseContentTypeStructured } from "@/features/tools/logic/network-tools";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatCard } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLES = ["application/json; charset=utf-8", "text/html", "multipart/form-data; boundary=----abc"];

export function ContentTypeParserWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLES[0]);
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const parsed = useMemo(() => parseContentTypeStructured(input), [input]);

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Globe className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button>} />}
      statusBar={<StatusBar left={[{ label: "MIME", value: parsed?.mime ?? "—", tone: "muted" }]} right={[{ label: "Status", value: parsed ? "Parsed ✓" : "Paste Content-Type", tone: parsed ? "success" : "muted" }]} />}
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <input value={input} onChange={(e) => setInput(e.target.value)} className="w-full rounded-xl border border-violet-500/30 bg-[#0d1117] px-4 py-3 font-mono text-sm text-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30" />
        <div className="flex flex-wrap gap-2">{SAMPLES.map((s) => (
          <button key={s} type="button" onClick={() => setInput(s)} className="rounded border border-border/60 px-2 py-1 font-mono text-[10px] text-muted-foreground hover:text-foreground">{s}</button>
        ))}</div>
        {parsed ? (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label="Type" value={parsed.type} tone="cyan" />
              <StatCard label="Subtype" value={parsed.subtype} tone="emerald" />
              <StatCard label="Params" value={Object.keys(parsed.params).length} tone="amber" />
            </div>
            {Object.keys(parsed.params).length > 0 ? (
              <div className="space-y-2">{Object.entries(parsed.params).map(([k, v]) => (
                <div key={k} className="flex gap-3 rounded-lg border border-border/60 bg-card/50 px-3 py-2 font-mono text-sm">
                  <span className="text-cyan-400">{k}</span><span className="text-muted-foreground">=</span><span className="text-emerald-400">{v}</span>
                </div>
              ))}</div>
            ) : null}
          </>
        ) : null}
      </div>
    </ToolLayout>
  );
}
