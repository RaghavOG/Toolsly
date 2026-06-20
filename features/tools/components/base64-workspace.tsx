"use client";

import { useMemo, useState } from "react";
import { Binary, Copy, Eraser } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { transformBase64 } from "@/features/tools/logic/transforms";
import { toolCategoryMap } from "@/features/tools/registry";
import { useAutoCopy } from "@/features/tools/hooks/use-auto-copy";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CodeEditor } from "@/components/tool-shell/code-editor";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { setAutoCopy } from "@/lib/storage/tool-ux";
import { useEditorPreferences } from "@/lib/stores/editor-preferences";
import { cn } from "@/lib/utils";

export function Base64Workspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const autoCopy = useAutoCopy();
  const prefs = useEditorPreferences();
  const [input, setInput] = useState("Hello, Toolsly!");
  const [mode, setMode] = useState<"encode" | "decode">("encode");

  usePersistedToolState({
    slug: tool.slug,
    input,
    secondaryInput: "",
    mode,
    generatedValue: "",
    setInput,
    setSecondaryInput: () => {},
    setMode,
    setGeneratedValue: () => {},
    pendingInput: "",
    pendingMode: undefined,
  });

  const { output, error } = useMemo(() => {
    const result = transformBase64(input, mode);
    return { output: result.error ? "" : result.output, error: result.error };
  }, [input, mode]);

  const copyOutput = () => {
    if (!output) return;
    void navigator.clipboard.writeText(output);
    toast.success("Copied");
  };

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Binary className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={copyOutput} disabled={!output}>
                <Copy className="size-3.5" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={() => setInput("")}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Mode", value: mode === "encode" ? "Encode" : "Decode", tone: "muted" }]}
          right={[
            {
              label: "Status",
              value: error ? "Error" : output ? "Ready ✓" : "Waiting",
              tone: error ? "error" : output ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="segmented-control">
            <button
              type="button"
              onClick={() => setMode("encode")}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium",
                mode === "encode" ? "bg-violet-600 text-white" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Encode
            </button>
            <button
              type="button"
              onClick={() => setMode("decode")}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium",
                mode === "decode" ? "bg-violet-600 text-white" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Decode
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="auto-copy-b64" checked={autoCopy} onCheckedChange={(v) => setAutoCopy(v === true)} />
            <Label htmlFor="auto-copy-b64" className="text-xs text-muted-foreground">
              Auto-copy output
            </Label>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Input</p>
            <CodeEditor value={input} onChange={setInput} language="plaintext" wordWrap={prefs.wrapLines} accent="violet" />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Output</p>
            {error ? (
              <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>
            ) : output ? (
              <pre className="min-h-[320px] overflow-auto rounded-lg border border-violet-500/30 bg-[#0d1117] p-4 font-mono text-sm leading-relaxed break-all text-violet-300">
                {output}
              </pre>
            ) : (
              <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-dashed border-border/80 text-sm text-muted-foreground">
                Output appears here
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
