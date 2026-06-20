"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, RefreshCw, Type } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { generateRandomString } from "@/features/tools/logic/security-ops";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { ColorizedSecret } from "@/components/tool-shell/syntax-highlight";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const LENGTHS = [8, 16, 24, 32, 64] as const;
const CHARSETS = [
  { id: "alphanumeric", label: "Alphanumeric" },
  { id: "alpha", label: "Letters" },
  { id: "numeric", label: "Numbers" },
  { id: "hex", label: "Hex" },
  { id: "symbols", label: "Symbols" },
] as const;

export function RandomStringGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const [length, setLength] = useState(16);
  const [charset, setCharset] = useState("alphanumeric");
  const [output, setOutput] = useState("");

  usePersistedToolState({
    slug: tool.slug, input: "", secondaryInput: "", mode: "encode", generatedValue: output,
    setInput: () => {}, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: setOutput,
    pendingInput: "", pendingMode: undefined,
  });

  const run = useCallback(() => setOutput(generateRandomString(length, charset)), [charset, length]);
  useEffect(() => { run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Type className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<Button variant="outline" size="sm" onClick={() => { void navigator.clipboard.writeText(output); toast.success("Copied"); }} disabled={!output}><Copy className="size-3.5" />Copy</Button>} />}
      statusBar={<StatusBar left={[{ label: "Length", value: String(length), tone: "muted" }]} right={[{ label: "Status", value: output ? "Generated ✓" : "Waiting", tone: output ? "success" : "muted" }]} />}
    >
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex flex-wrap gap-1">{LENGTHS.map((n) => (
          <button key={n} type="button" onClick={() => setLength(n)} className={cn("rounded px-2 py-1 text-xs font-medium", length === n ? "bg-sky-600 text-white" : "bg-muted/60 text-muted-foreground")}>{n}</button>
        ))}</div>
        <div className="flex flex-wrap gap-1">{CHARSETS.map((c) => (
          <button key={c.id} type="button" onClick={() => setCharset(c.id)} className={cn("rounded px-2 py-1 text-xs font-medium", charset === c.id ? "bg-emerald-600 text-white" : "bg-muted/60 text-muted-foreground")}>{c.label}</button>
        ))}</div>
        <section className="rounded-xl border border-sky-500/25 bg-gradient-to-b from-sky-500/5 to-card">
          <button type="button" onClick={() => output && navigator.clipboard.writeText(output)} className="flex min-h-[120px] w-full items-center justify-center px-6 py-6">
            {output ? <ColorizedSecret value={output} className="text-lg" /> : <span className="text-muted-foreground">…</span>}
          </button>
          <footer className="border-t border-border/60 px-4 py-3 text-right">
            <Button onClick={run} className="gap-1"><RefreshCw className="size-3.5" />New string</Button>
          </footer>
        </section>
      </div>
    </ToolLayout>
  );
}
