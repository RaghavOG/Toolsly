"use client";

import { useMemo, useState } from "react";
import { Eraser, Terminal } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { fetchToCurl } from "@/features/tools/logic/network-tools";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = `const response = await fetch("https://api.example.com/users", {
  method: "GET",
  headers: { "Authorization": "Bearer token" },
});`;

export function FetchToCurlWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => fetchToCurl(input), [input]);
  const output = result.error ? "" : result.output;

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Terminal className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button>} />}
      statusBar={<StatusBar left={[{ label: "Output", value: "cURL", tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Converted ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-sky-400">fetch()</p>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[300px] w-full rounded-xl border border-sky-500/30 bg-[#0d1117] p-3 font-mono text-sm text-sky-200" />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-amber-400">cURL command</p>
          {result.error ? <p className="text-destructive">{result.error}</p> : output ? (
            <>
              <pre className="min-h-[260px] overflow-auto rounded-xl border border-amber-500/30 bg-[#0d1117] p-3 font-mono text-sm text-amber-300 whitespace-pre-wrap">{output}</pre>
              <CopyChip label="cURL" value={output} className="mt-3" />
            </>
          ) : null}
        </div>
      </div>
    </ToolLayout>
  );
}
