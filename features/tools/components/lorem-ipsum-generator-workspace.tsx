"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Text } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { generateLorem } from "@/features/tools/logic/text-transforms";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { WorkspaceToolbarActions } from "@/components/tool-shell/workspace-toolbar-actions";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const COUNTS = [1, 2, 3, 5, 8] as const;

export function LoremIpsumGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const [paragraphs, setParagraphs] = useState(3);
  const [output, setOutput] = useState("");

  usePersistedToolState({
    slug: tool.slug, input: "", secondaryInput: "", mode: "encode", generatedValue: output,
    setInput: () => {}, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: setOutput,
    pendingInput: "", pendingMode: undefined,
  });

  const run = useCallback(() => setOutput(generateLorem(paragraphs).output), [paragraphs]);
  useEffect(() => { run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Text className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<WorkspaceToolbarActions tool={tool} output={output} downloadFilename="lorem-ipsum.txt" />} />}
      statusBar={<StatusBar left={[{ label: "Paragraphs", value: String(paragraphs), tone: "muted" }]} right={[{ label: "Status", value: output ? "Generated ✓" : "Waiting", tone: output ? "success" : "muted" }]} />}
    >
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {COUNTS.map((n) => (
            <button key={n} type="button" onClick={() => setParagraphs(n)} className={cn("rounded px-2.5 py-1 text-xs font-medium", paragraphs === n ? "bg-amber-600 text-white" : "bg-muted/60 text-muted-foreground")}>{n}</button>
          ))}
          <Button onClick={run} className="ml-auto gap-1"><RefreshCw className="size-3.5" />Generate</Button>
        </div>
        <div className="rounded-xl border border-amber-500/25 bg-gradient-to-b from-amber-500/5 to-[#0d1117] p-6">
          {output.split("\n\n").map((p, i) => (
            <p key={i} className="mb-4 text-sm leading-relaxed text-slate-300 last:mb-0">{p}</p>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}
