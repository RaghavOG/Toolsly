"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Eraser, Fingerprint, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { generateUlid } from "@/features/tools/logic/generators";
import { toolCategoryMap } from "@/features/tools/registry";
import { useAutoCopy } from "@/features/tools/hooks/use-auto-copy";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { setAutoCopy } from "@/lib/storage/tool-ux";

export function UlidGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const autoCopy = useAutoCopy();
  const [output, setOutput] = useState("");

  usePersistedToolState({
    slug: tool.slug, input: "", secondaryInput: "", mode: "encode", generatedValue: output,
    setInput: () => {}, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: setOutput,
    pendingInput: "", pendingMode: undefined,
  });

  const runGenerate = useCallback(() => {
    const value = generateUlid();
    setOutput(value);
    if (autoCopy) {
      void navigator.clipboard.writeText(value);
      toast.success("Generated and copied");
    }
  }, [autoCopy]);

  useEffect(() => {
    if (!output) runGenerate();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const copyOutput = useCallback(() => {
    if (!output) return;
    void navigator.clipboard.writeText(output);
    toast.success("Copied");
  }, [output]);

  useToolKeyboard({ onRun: runGenerate, onCopyOutput: copyOutput });

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Fingerprint className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={copyOutput} disabled={!output}><Copy className="size-3.5" />Copy</Button>
              <Button variant="outline" size="sm" onClick={() => setOutput("")}><Eraser className="size-3.5" />Clear</Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Format", value: "Crockford ULID", tone: "muted" }]}
          right={[{ label: "Status", value: output ? "Generated ✓" : "Waiting", tone: output ? "success" : "muted" }]}
        />
      }
    >
      <div className="mx-auto w-full max-w-xl">
        <section className="overflow-hidden rounded-xl border border-amber-500/25 bg-gradient-to-b from-amber-500/5 to-card shadow-lg">
          <button type="button" onClick={() => void copyOutput()}
            className="flex w-full min-h-[200px] flex-col items-center justify-center gap-2 px-6 py-10 hover:bg-muted/10">
            <p className="break-all font-mono text-2xl tracking-wide text-amber-400 sm:text-3xl">{output || "…"}</p>
            <p className="text-xs text-muted-foreground">Click to copy</p>
          </button>
          <footer className="flex items-center justify-between gap-3 border-t border-border/60 px-4 py-4">
            <div className="flex items-center gap-2">
              <Switch id="auto-copy-ulid" checked={autoCopy} onCheckedChange={(v) => setAutoCopy(v === true)} />
              <Label htmlFor="auto-copy-ulid" className="text-xs text-muted-foreground">Auto-copy</Label>
            </div>
            <Button size="lg" onClick={runGenerate} className="gap-2">
              <RefreshCw className="size-4" />
              New ULID
            </Button>
          </footer>
        </section>
      </div>
    </ToolLayout>
  );
}
