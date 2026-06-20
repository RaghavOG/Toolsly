"use client";

import { useMemo, useState } from "react";
import { Braces, Copy, Download, Eraser } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { jsonToJsonSchema } from "@/features/tools/logic/jsonpath";
import { JsonHighlight } from "@/components/tool-shell/syntax-highlight";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = `{
  "name": "Toolsly",
  "version": "1.0.0",
  "features": ["json", "base64"]
}`;

export function JsonToJsonSchemaWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => jsonToJsonSchema(input), [input]);
  const output = result.error ? "" : result.output;

  let parsed: unknown = null;
  if (output) { try { parsed = JSON.parse(output); } catch { /* */ } }

  const download = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "schema.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Braces className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<><Button variant="outline" size="sm" onClick={() => output && navigator.clipboard.writeText(output)} disabled={!output}><Copy className="size-3.5" />Copy</Button>
          <Button variant="outline" size="sm" onClick={download} disabled={!output}><Download className="size-3.5" />Download</Button>
          <Button variant="outline" size="sm" onClick={() => setInput(SAMPLE)}><Eraser className="size-3.5" />Reset</Button></>} />}
      statusBar={<StatusBar left={[{ label: "Output", value: "JSON Schema", tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Generated ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Sample JSON</p>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[320px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-violet-400">Generated schema</p>
          {result.error ? <p className="text-destructive">{result.error}</p> : parsed ? <JsonHighlight value={parsed} /> : (
            <pre className="min-h-[320px] overflow-auto rounded-xl border border-violet-500/30 bg-[#0d1117] p-3 font-mono text-sm text-violet-300">{output}</pre>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
