"use client";

import { useMemo, useState } from "react";
import { Braces, Copy, Eraser } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { testJsonPath } from "@/features/tools/logic/jsonpath";
import { JsonHighlight } from "@/components/tool-shell/syntax-highlight";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = `{
  "store": {
    "book": [
      { "category": "fiction", "title": "Dune", "price": 12.99 },
      { "category": "fiction", "title": "Neuromancer", "price": 9.99 }
    ]
  }
}`;

export function JsonpathTesterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  const [path, setPath] = useState("$.store.book[*].title");

  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: path, mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: setPath, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const result = useMemo(() => testJsonPath(input, path), [input, path]);
  const output = result.error ? "" : result.output;

  let parsed: unknown = null;
  if (output) {
    try { parsed = JSON.parse(output); } catch { /* */ }
  }

  const matchCount = result.debug?.message?.match(/\d+/)?.[0];

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Braces className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<><Button variant="outline" size="sm" onClick={() => output && navigator.clipboard.writeText(output)} disabled={!output}><Copy className="size-3.5" />Copy</Button>
          <Button variant="outline" size="sm" onClick={() => { setInput(SAMPLE); setPath("$.store.book[*].title"); }}><Eraser className="size-3.5" />Reset</Button></>} />}
      statusBar={<StatusBar left={[{ label: "Matches", value: matchCount ?? "—", tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Matched ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/5 px-3 py-2">
          <span className="text-xs font-semibold uppercase text-violet-400">JSONPath</span>
          <Input value={path} onChange={(e) => setPath(e.target.value)} className="h-8 flex-1 border-0 bg-transparent font-mono text-sm text-violet-200 shadow-none focus-visible:ring-0" placeholder="$.store.book[*].title" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">JSON document</p>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[300px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-emerald-500">Results</p>
            {result.error ? <p className="text-destructive">{result.error}</p> : parsed !== null ? (
              <JsonHighlight value={parsed} />
            ) : (
              <pre className="min-h-[300px] overflow-auto rounded-xl border border-emerald-500/30 bg-[#0d1117] p-3 font-mono text-sm text-emerald-300">{output}</pre>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
