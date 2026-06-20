"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, Replace } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { findReplaceText } from "@/features/tools/logic/text-cleanup";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { MatchHighlight } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

export function FindReplaceWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState("Hello Toolsly! Toolsly is fast.");
  const [find, setFind] = useState("Toolsly");
  const [replace, setReplace] = useState("Toolsly++");
  const [useRegex, setUseRegex] = useState(false);

  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: find, mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: setFind, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const result = useMemo(() => findReplaceText(input, find, replace, useRegex), [find, input, replace, useRegex]);
  const count = result.debug?.message?.match(/\d+/)?.[0];

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Replace className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<><Button variant="outline" size="sm" onClick={() => result.output && navigator.clipboard.writeText(result.output)} disabled={!result.output}><Copy className="size-3.5" />Copy</Button>
          <Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button></>} />}
      statusBar={<StatusBar left={[{ label: "Replacements", value: count ?? "0", tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : result.output ? "Done ✓" : "Waiting", tone: result.error ? "error" : result.output ? "success" : "muted" }]} />}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={8} className="w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
          <div className="flex flex-wrap items-center gap-2">
            <Input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find" className="h-9 w-36 font-mono text-xs" />
            <Input value={replace} onChange={(e) => setReplace(e.target.value)} placeholder="Replace with" className="h-9 w-36 font-mono text-xs" />
            <Switch id="regex-fr" checked={useRegex} onCheckedChange={(v) => setUseRegex(v === true)} />
            <Label htmlFor="regex-fr" className="text-xs text-muted-foreground">Regex</Label>
          </div>
          {find && !useRegex ? (
            <div className="rounded-lg border border-amber-500/20 bg-[#161b22] p-3">
              <p className="mb-1 text-[10px] uppercase text-amber-500">Matches in source</p>
              <MatchHighlight text={input} pattern={find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} />
            </div>
          ) : null}
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-emerald-500">Result</p>
          {result.error ? <p className="text-destructive">{result.error}</p> : (
            <pre className="min-h-[280px] overflow-auto rounded-xl border border-emerald-500/30 bg-[#0d1117] p-4 font-mono text-sm text-emerald-300 whitespace-pre-wrap">{result.output}</pre>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
