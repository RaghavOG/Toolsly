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
  renderOutput?: (value: string) => ReactNode;
  /** Accent stripe on the output card */
  accent?: "indigo" | "emerald" | "amber" | "rose";
};

const accentRing: Record<NonNullable<GeneratorToolWorkspaceProps["accent"]>, string> = {
  indigo: "border-indigo-500/25 from-indigo-500/5",
  emerald: "border-emerald-500/25 from-emerald-500/5",
  amber: "border-amber-500/25 from-amber-500/5",
  rose: "border-rose-500/25 from-rose-500/5",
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
  renderOutput,
  accent = "indigo",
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
        <section
          className={cn(
            "overflow-hidden rounded-xl border bg-gradient-to-b to-card shadow-md",
            accentRing[accent],
          )}
        >
          <header className="flex items-center justify-between border-b border-border/60 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-medium text-foreground">Output</h3>
              <span className="rounded-md bg-muted/60 px-2 py-0.5 text-xs text-muted-foreground">
                {output ? outputLabel : "Empty"}
              </span>
            </div>
          </header>

          <div
            className={cn(
              "flex min-h-[min(36vh,260px)] flex-col items-center justify-center gap-3 px-6 py-10 text-center",
              output && "cursor-pointer hover:bg-muted/10",
            )}
            onClick={() => output && void copyOutput()}
            onKeyDown={(e) => e.key === "Enter" && output && void copyOutput()}
            role={output ? "button" : undefined}
            tabIndex={output ? 0 : undefined}
          >
            {output ? (
              <>
                {renderOutput ? (
                  renderOutput(output)
                ) : (
                  <p className="break-all font-mono text-xl leading-relaxed text-foreground sm:text-2xl">{output}</p>
                )}
                <p className="text-xs text-muted-foreground">Click to copy</p>
              </>
            ) : (
              <>
                <RefreshCw className="size-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">{emptyHint}</p>
              </>
            )}
          </div>

          <footer className="flex flex-col gap-3 border-t border-border/60 bg-card/90 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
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
            </div>
            <Button size="lg" onClick={runGenerate} className="gap-2 shadow-sm">
              <RefreshCw className="size-4" />
              {primaryActionLabel}
            </Button>
          </footer>
        </section>
      </div>
    </ToolLayout>
  );
}
