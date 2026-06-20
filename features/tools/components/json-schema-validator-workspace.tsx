"use client";

import { useMemo, useState } from "react";
import { Braces, CheckCircle2, Eraser, XCircle } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { validateJsonSchema } from "@/features/tools/logic/json-schema";
import { JsonHighlight } from "@/components/tool-shell/syntax-highlight";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const DATA = '{"name":"Toolsly","version":"1.0.0"}';
const SCHEMA = `{
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "version": { "type": "string" }
  },
  "required": ["name"]
}`;

export function JsonSchemaValidatorWorkspace({ tool }: { tool: ToolDefinition }) {
  const [data, setData] = useState(DATA);
  const [schema, setSchema] = useState(SCHEMA);
  usePersistedToolState({
    slug: tool.slug, input: data, secondaryInput: schema, mode: "encode", generatedValue: "",
    setInput: setData, setSecondaryInput: setSchema, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => validateJsonSchema(data, schema), [data, schema]);
  const valid = result.output?.startsWith("✓");
  const errors = result.output?.startsWith("✗") ? result.output.split("\n").slice(2).filter(Boolean) : [];

  let parsedData: unknown = null;
  let parsedSchema: unknown = null;
  try { parsedData = JSON.parse(data); } catch { /* */ }
  try { parsedSchema = JSON.parse(schema); } catch { /* */ }

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Braces className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<Button variant="outline" size="sm" onClick={() => { setData(DATA); setSchema(SCHEMA); }}><Eraser className="size-3.5" />Reset</Button>} />}
      statusBar={<StatusBar left={[{ label: "Errors", value: String(errors.length), tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : result.output ? (valid ? "Valid ✓" : "Invalid") : "Waiting", tone: result.error ? "error" : valid ? "success" : result.output ? "error" : "muted" }]} />}
    >
      <div className="flex flex-col gap-4">
        {result.output ? (
          <div className={cn("flex items-center gap-3 rounded-xl border px-5 py-4", valid ? "border-emerald-500/30 bg-emerald-500/10" : "border-rose-500/30 bg-rose-500/10")}>
            {valid ? <CheckCircle2 className="size-6 text-emerald-400" /> : <XCircle className="size-6 text-rose-400" />}
            <p className={cn("font-medium", valid ? "text-emerald-300" : "text-rose-300")}>{result.output.split("\n")[0]}</p>
          </div>
        ) : null}
        {errors.length > 0 ? (
          <ul className="space-y-1 rounded-xl border border-rose-500/20 bg-[#0d1117] p-4">
            {errors.map((err, i) => <li key={i} className="font-mono text-sm text-rose-300">{err}</li>)}
          </ul>
        ) : null}
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-cyan-400">JSON data</p>
            <textarea value={data} onChange={(e) => setData(e.target.value)} className="mb-2 min-h-[140px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
            {parsedData ? <JsonHighlight value={parsedData} /> : null}
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-violet-400">JSON Schema</p>
            <textarea value={schema} onChange={(e) => setSchema(e.target.value)} className="mb-2 min-h-[140px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
            {parsedSchema ? <JsonHighlight value={parsedSchema} /> : null}
          </div>
        </div>
        {result.error ? <p className="text-destructive">{result.error}</p> : null}
      </div>
    </ToolLayout>
  );
}
