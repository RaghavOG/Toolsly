"use client";

import { useMemo, useState } from "react";
import { Eraser, Globe } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { parseHttpHeadersStructured } from "@/features/tools/logic/network-tools";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { JsonHighlight } from "@/components/tool-shell/syntax-highlight";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = `Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
X-Request-Id: abc-123`;

export function HttpHeaderParserWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const parsed = useMemo(() => parseHttpHeadersStructured(input), [input]);
  const json = parsed.headers.length ? Object.fromEntries(parsed.headers.map((h) => [h.name, h.value])) : null;

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Globe className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<><Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button><Button variant="outline" size="sm" onClick={() => setInput(SAMPLE)}>Sample</Button></>} />}
      statusBar={<StatusBar left={[{ label: "Headers", value: String(parsed.headers.length), tone: "muted" }]} right={[{ label: "Status", value: parsed.error ? "Error" : parsed.headers.length ? "Parsed ✓" : "Waiting", tone: parsed.error ? "error" : parsed.headers.length ? "success" : "muted" }]} />}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false}
          className="min-h-[320px] w-full rounded-xl border border-sky-500/25 bg-[#0d1117] p-4 font-mono text-xs text-slate-300 focus:outline-none" />
        <div className="space-y-2">
          {parsed.error ? <p className="text-sm text-destructive">{parsed.error}</p> : null}
          {parsed.headers.map((h) => (
            <div key={h.name} className="rounded-lg border border-border/60 bg-card/40 px-3 py-2">
              <p className="text-xs font-bold uppercase tracking-wide text-cyan-400">{h.name}</p>
              <p className="mt-1 font-mono text-sm text-emerald-300 break-all">{h.value}</p>
            </div>
          ))}
          {json ? <div><p className="mb-2 text-xs font-semibold text-muted-foreground">As JSON</p><JsonHighlight value={json} /></div> : null}
        </div>
      </div>
    </ToolLayout>
  );
}
