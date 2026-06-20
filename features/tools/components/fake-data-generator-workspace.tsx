"use client";

import { useCallback, useEffect, useState } from "react";
import { Database, RefreshCw } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { generateFakeData } from "@/features/tools/logic/fake-data";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { JsonHighlight } from "@/components/tool-shell/syntax-highlight";
import { WorkspaceToolbarActions } from "@/components/tool-shell/workspace-toolbar-actions";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const TYPES = ["mixed", "person", "company", "address"] as const;

export function FakeDataGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const [count, setCount] = useState(5);
  const [type, setType] = useState<(typeof TYPES)[number]>("mixed");
  const [output, setOutput] = useState("");

  usePersistedToolState({
    slug: tool.slug, input: "", secondaryInput: "", mode: "encode", generatedValue: output,
    setInput: () => {}, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: setOutput,
    pendingInput: "", pendingMode: undefined,
  });

  const run = useCallback(() => {
    const r = generateFakeData(count, type);
    setOutput(r.output);
  }, [count, type]);

  useEffect(() => { run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  let parsed: unknown = null;
  try { parsed = JSON.parse(output); } catch { /* */ }

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Database className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<WorkspaceToolbarActions tool={tool} output={output} downloadFilename="fake-data.json" />} />}
      statusBar={<StatusBar left={[{ label: "Records", value: String(count), tone: "muted" }]} right={[{ label: "Status", value: output ? "Generated ✓" : "Waiting", tone: output ? "success" : "muted" }]} />}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {[3, 5, 10, 20, 50].map((n) => (
            <button key={n} type="button" onClick={() => setCount(n)} className={cn("rounded px-2.5 py-1 text-xs font-medium", count === n ? "bg-emerald-600 text-white" : "bg-muted/60 text-muted-foreground")}>{n}</button>
          ))}
          {TYPES.map((t) => (
            <button key={t} type="button" onClick={() => setType(t)} className={cn("rounded px-2.5 py-1 text-xs font-medium capitalize", type === t ? "bg-cyan-600 text-white" : "bg-muted/60 text-muted-foreground")}>{t}</button>
          ))}
          <Button onClick={run} className="ml-auto gap-1"><RefreshCw className="size-3.5" />Generate</Button>
        </div>
        {parsed ? <JsonHighlight value={parsed} /> : <pre className="rounded-lg border border-border/60 bg-[#0d1117] p-4 font-mono text-xs text-slate-300">{output}</pre>}
      </div>
    </ToolLayout>
  );
}
