"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Eraser, Lock, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { generatePassword } from "@/features/tools/logic/generators";
import { toolCategoryMap } from "@/features/tools/registry";
import { useAutoCopy } from "@/features/tools/hooks/use-auto-copy";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import { ColorizedSecret } from "@/components/tool-shell/syntax-highlight";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { setAutoCopy } from "@/lib/storage/tool-ux";
import { cn } from "@/lib/utils";

const LENGTHS = [8, 12, 16, 24, 32, 48] as const;

export function PasswordGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const autoCopy = useAutoCopy();
  const [length, setLength] = useState(16);
  const [output, setOutput] = useState("");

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
    const value = generatePassword(length);
    setOutput(value);
    if (autoCopy) {
      void navigator.clipboard.writeText(value);
      toast.success("Generated and copied");
    } else {
      toast.success("New password generated");
    }
  }, [autoCopy, length]);

  useEffect(() => {
    if (!output) runGenerate();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const copyOutput = useCallback(() => {
    if (!output) return;
    void navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  }, [output]);

  useToolKeyboard({ onRun: runGenerate, onCopyOutput: copyOutput });

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Lock className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={copyOutput} disabled={!output}>
                <Copy className="size-3.5" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={() => setOutput("")} disabled={!output}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Length", value: String(length), tone: "muted" }]}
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
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <section className="overflow-hidden rounded-xl border border-violet-500/20 bg-gradient-to-b from-violet-500/5 to-card shadow-lg">
          <div className="flex min-h-[min(45vh,320px)] flex-col items-center justify-center gap-4 px-6 py-10">
            {output ? (
              <button type="button" onClick={() => void copyOutput()} className="w-full text-center transition-opacity hover:opacity-90">
                <ColorizedSecret value={output} />
                <p className="mt-3 text-xs text-muted-foreground">Click password to copy</p>
              </button>
            ) : (
              <p className="text-sm text-muted-foreground">Generating…</p>
            )}
          </div>

          <footer className="flex flex-col gap-4 border-t border-border/60 bg-card/80 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-muted-foreground">Length</span>
              {LENGTHS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setLength(n)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    length === n
                      ? "bg-violet-600 text-white shadow-sm"
                      : "bg-muted/60 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {n}
                </button>
              ))}
            </div>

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
              <Button size="lg" onClick={runGenerate} className="min-w-[160px] gap-2 shadow-md">
                <RefreshCw className="size-4" />
                Generate new
              </Button>
            </div>
          </footer>
        </section>

        <div className="flex flex-wrap justify-center gap-4 text-[11px] font-medium uppercase tracking-wide">
          <span className="text-sky-500">Uppercase</span>
          <span className="text-emerald-500">Lowercase</span>
          <span className="text-amber-500">Numbers</span>
          <span className="text-rose-500">Symbols</span>
        </div>
      </div>
    </ToolLayout>
  );
}
