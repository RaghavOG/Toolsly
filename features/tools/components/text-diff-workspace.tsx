"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, GitCompare } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { diffText } from "@/features/tools/logic/text-diff";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatCard } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const A = "line one\nline two\nline three";
const B = "line one\nline 2\nline three";

function DiffLine({ line }: { line: string }) {
  if (line.startsWith("+ ")) return <div className="bg-emerald-500/15 px-2 py-0.5 font-mono text-sm text-emerald-400">{line}</div>;
  if (line.startsWith("- ")) return <div className="bg-rose-500/15 px-2 py-0.5 font-mono text-sm text-rose-400">{line}</div>;
  return <div className="px-2 py-0.5 font-mono text-sm text-slate-500">{line}</div>;
}

export function TextDiffWorkspace({ tool }: { tool: ToolDefinition }) {
  const [left, setLeft] = useState(A);
  const [right, setRight] = useState(B);
  usePersistedToolState({
    slug: tool.slug, input: left, secondaryInput: right, mode: "encode", generatedValue: "",
    setInput: setLeft, setSecondaryInput: setRight, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => diffText(left, right), [left, right]);
  const lines = result.output ? result.output.split("\n").slice(2) : [];
  const summary = result.debug?.message ?? "";

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<GitCompare className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<><Button variant="outline" size="sm" onClick={() => result.output && navigator.clipboard.writeText(result.output)} disabled={!result.output}><Copy className="size-3.5" />Copy</Button>
          <Button variant="outline" size="sm" onClick={() => { setLeft(""); setRight(""); }}><Eraser className="size-3.5" />Clear</Button></>} />}
      statusBar={<StatusBar left={[{ label: "Changes", value: summary || "—", tone: "muted" }]} right={[{ label: "Status", value: result.output ? "Diff ready ✓" : "Waiting", tone: result.output ? "success" : "muted" }]} />}
    >
      <div className="flex flex-col gap-4">
        {summary ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {summary.split(",").map((part) => {
              const [n, label] = part.trim().split(" ");
              return <StatCard key={label} label={label ?? "change"} value={n} tone={label?.includes("added") ? "emerald" : label?.includes("removed") ? "rose" : "amber"} />;
            })}
          </div>
        ) : null}
        <div className="grid gap-4 lg:grid-cols-2">
          <textarea value={left} onChange={(e) => setLeft(e.target.value)} placeholder="Text A" className="min-h-[200px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
          <textarea value={right} onChange={(e) => setRight(e.target.value)} placeholder="Text B" className="min-h-[200px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
        </div>
        <div className="overflow-auto rounded-xl border border-violet-500/25 bg-[#0d1117] py-2">
          {lines.map((line, i) => <DiffLine key={`${i}-${line}`} line={line} />)}
        </div>
      </div>
    </ToolLayout>
  );
}
