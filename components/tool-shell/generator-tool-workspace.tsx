"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Copy, Eraser, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { useAutoCopy } from "@/features/tools/hooks/use-auto-copy";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { ActionBar } from "@/components/tool-shell/action-bar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { setAutoCopy } from "@/lib/storage/tool-ux";
import { cn } from "@/lib/utils";

type GeneratorToolWorkspaceProps = {
  tool: ToolDefinition;
  icon: ReactNode;
  breadcrumb: { label: string; href?: string }[];
  generate: () => string;
  actionTrailing?: ReactNode;
  primaryActionLabel?: string;
  autoGenerateOnMount?: boolean;
  outputLabel?: string;
  emptyHint?: string;
};

export function GeneratorToolWorkspace({
  tool,
  icon,
  breadcrumb,
  generate,
  actionTrailing,
  primaryActionLabel = "Generate",
  autoGenerateOnMount = false,
  outputLabel = "Generated value",
  emptyHint = "Click Generate to create a value",
}: GeneratorToolWorkspaceProps) {
  const autoCopy = useAutoCopy();
  const [output, setOutput] = useState("");
  const [hasGenerated, setHasGenerated] = useState(false);

  usePersistedToolState({
    slug: tool.slug,
    input: "",
    secondaryInput: "",
    mode: "encode",
    generatedValue: output,
    setInput: () => {},
    setSecondaryInput: () => {},
    setMode: () => {},
    setGeneratedValue: setOutput,
    pendingInput: "",
    pendingMode: undefined,
  });

  const runGenerate = useCallback(() => {
    const value = generate();
    setOutput(value);
    setHasGenerated(true);
    if (autoCopy) {
      void navigator.clipboard.writeText(value);
      toast.success("Generated and copied");
    } else {
      toast.success("Generated");
    }
  }, [autoCopy, generate]);

  useEffect(() => {
    if (!autoGenerateOnMount || hasGenerated || output) return;
    runGenerate();
  }, [autoGenerateOnMount, hasGenerated, output, runGenerate]);

  const copyOutput = useCallback(() => {
    if (!output) return;
    void navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  }, [output]);

  const clearOutput = useCallback(() => {
    setOutput("");
    setHasGenerated(false);
  }, []);

  useToolKeyboard({ onRun: runGenerate, onCopyOutput: copyOutput });

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={icon}
          breadcrumb={breadcrumb}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={copyOutput} disabled={!output}>
                <Copy className="size-3.5" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={clearOutput} disabled={!output}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button size="sm" onClick={runGenerate}>
                <RefreshCw className="size-3.5" />
                {primaryActionLabel}
              </Button>
            </>
          }
        />
      }
      actionBar={
        <ActionBar
          items={[
            {
              id: "generate",
              label: primaryActionLabel,
              active: true,
              onClick: runGenerate,
            },
          ]}
          trailing={
            <>
              <div className="flex items-center gap-2">
                <Switch
                  id={`auto-copy-${tool.slug}`}
                  checked={autoCopy}
                  onCheckedChange={(v) => setAutoCopy(v === true)}
                />
                <Label htmlFor={`auto-copy-${tool.slug}`} className="text-xs font-normal text-muted-foreground">
                  Auto-copy
                </Label>
              </div>
              {actionTrailing}
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Length", value: output ? String(output.length) : "—", tone: "muted" }]}
          right={[
            {
              label: "Status",
              value: output ? "Generated ✓" : "Waiting",
              tone: output ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="mx-auto w-full max-w-3xl">
        <section className="overflow-hidden rounded-xl border border-border bg-[#111827]">
          <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-medium text-foreground">Output</h3>
              <span className="rounded-md bg-muted/60 px-2 py-0.5 text-xs text-muted-foreground">
                {output ? outputLabel : "Empty"}
              </span>
            </div>
            {output ? (
              <Button variant="ghost" size="sm" onClick={copyOutput}>
                <Copy className="size-3.5" />
                Copy
              </Button>
            ) : null}
          </header>

          <button
            type="button"
            onClick={() => (output ? void copyOutput() : runGenerate())}
            className={cn(
              "flex w-full min-h-[min(40vh,280px)] flex-col items-center justify-center gap-3 px-6 py-12 text-center transition-colors",
              output
                ? "cursor-pointer hover:bg-primary/5"
                : "cursor-pointer hover:bg-muted/20",
            )}
          >
            {output ? (
              <>
                <p className="break-all font-mono text-xl leading-relaxed text-primary sm:text-2xl md:text-3xl">
                  {output}
                </p>
                <p className="text-xs text-muted-foreground">Click to copy</p>
              </>
            ) : (
              <>
                <RefreshCw className="size-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">{emptyHint}</p>
                <span className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                  {primaryActionLabel}
                </span>
              </>
            )}
          </button>
        </section>
      </div>
    </ToolLayout>
  );
}
