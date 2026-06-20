"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Eraser, GitCompare, XCircle } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { compareJson } from "@/features/tools/logic/json-ops";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { JsonHighlight } from "@/components/tool-shell/syntax-highlight";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const A = `{"name":"Toolsly","version":"1.0.0","features":["json","base64"]}`;
const B = `{"name":"Toolsly","version":"1.0.1","features":["json","base64","regex"]}`;

export function JsonCompareWorkspace({ tool }: { tool: ToolDefinition }) {
  const [left, setLeft] = useState(A);
  const [right, setRight] = useState(B);
  const [sortKeys, setSortKeys] = useState(false);
  usePersistedToolState({
    slug: tool.slug, input: left, secondaryInput: right, mode: "encode", generatedValue: "",
    setInput: setLeft, setSecondaryInput: setRight, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => compareJson(left, right, { sortKeys }), [left, right, sortKeys]);
  const equal = result.output?.startsWith("✓");

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<GitCompare className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<Button variant="outline" size="sm" onClick={() => { setLeft(""); setRight(""); }}><Eraser className="size-3.5" />Clear</Button>} />}
      statusBar={<StatusBar left={[{ label: "Sort keys", value: sortKeys ? "On" : "Off", tone: "muted" }]}
        right={[{ label: "Status", value: result.error ? "Error" : equal ? "Equal ✓" : result.output ? "Diff" : "Waiting", tone: result.error ? "error" : equal ? "success" : result.output ? "muted" : "muted" }]} />}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Switch id="sort-keys" checked={sortKeys} onCheckedChange={(v) => setSortKeys(v === true)} />
          <Label htmlFor="sort-keys" className="text-xs text-muted-foreground">Sort keys before compare</Label>
        </div>
        <div className={cn("flex items-center gap-3 rounded-xl border px-4 py-3",
          equal ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400" : result.output && !result.error ? "border-amber-500/40 bg-amber-500/10 text-amber-400" : "border-border/60 text-muted-foreground")}>
          {equal ? <CheckCircle2 className="size-5" /> : result.output ? <XCircle className="size-5" /> : <GitCompare className="size-5 opacity-50" />}
          <span className="font-medium">{result.error ?? (equal ? "Documents are equal" : result.output ? "Differences found" : "Paste JSON in both panels")}</span>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div><p className="mb-1 text-xs font-semibold text-cyan-500">JSON A</p>
            <textarea value={left} onChange={(e) => setLeft(e.target.value)} className="min-h-[200px] w-full rounded-lg border border-cyan-500/25 bg-[#0d1117] p-3 font-mono text-xs text-slate-200" /></div>
          <div><p className="mb-1 text-xs font-semibold text-emerald-500">JSON B</p>
            <textarea value={right} onChange={(e) => setRight(e.target.value)} className="min-h-[200px] w-full rounded-lg border border-emerald-500/25 bg-[#0d1117] p-3 font-mono text-xs text-slate-200" /></div>
        </div>
        {result.output && !equal && !result.error ? (
          <pre className="overflow-auto rounded-lg border border-amber-500/30 bg-[#0d1117] p-4 font-mono text-xs text-amber-200 whitespace-pre-wrap">{result.output}</pre>
        ) : null}
        {equal && !result.error ? <JsonHighlight value={left} /> : null}
      </div>
    </ToolLayout>
  );
}
