"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, RefreshCw, Sparkle } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { generateRandomNumber } from "@/features/tools/logic/security-ops";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const COUNTS = [1, 5, 10, 20, 50] as const;

export function RandomNumberGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const min = 1;
  const max = 100;
  const [count, setCount] = useState(5);
  const [output, setOutput] = useState("");

  usePersistedToolState({
    slug: tool.slug, input: "", secondaryInput: "", mode: "encode", generatedValue: output,
    setInput: () => {}, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: setOutput,
    pendingInput: "", pendingMode: undefined,
  });

  const run = useCallback(() => setOutput(generateRandomNumber(min, max, count)), [count]);
  useEffect(() => { run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const numbers = output ? output.split("\n").filter(Boolean) : [];

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Sparkle className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<Button variant="outline" size="sm" onClick={() => { void navigator.clipboard.writeText(output); toast.success("Copied"); }} disabled={!output}><Copy className="size-3.5" />Copy</Button>} />}
      statusBar={<StatusBar left={[{ label: "Range", value: `${min}–${max}`, tone: "muted" }]} right={[{ label: "Status", value: output ? "Generated ✓" : "Waiting", tone: output ? "success" : "muted" }]} />}
    >
      <div className="mx-auto max-w-xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {COUNTS.map((n) => (
            <button key={n} type="button" onClick={() => setCount(n)} className={cn("rounded px-2.5 py-1 text-xs font-medium", count === n ? "bg-violet-600 text-white" : "bg-muted/60 text-muted-foreground")}>{n}</button>
          ))}
          <Button onClick={run} className="ml-auto gap-1"><RefreshCw className="size-3.5" />Roll</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {numbers.map((n, i) => (
            <span key={`${n}-${i}`} className="inline-flex min-w-[3rem] items-center justify-center rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 font-mono text-lg font-semibold text-violet-300">{n}</span>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}
