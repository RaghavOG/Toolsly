"use client";

import { useMemo, useState } from "react";
import { Braces, CheckCircle2, Eraser, XCircle } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { beautifyJson, validateJson } from "@/features/tools/logic/json-ops";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { JsonHighlight } from "@/components/tool-shell/syntax-highlight";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const SAMPLE = `{
  "name": "Toolsly",
  "version": "1.0.0",
  "features": ["json", "base64"]
}`;

export function JsonValidatorWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState(SAMPLE);
  const [stripComments, setStripComments] = useState(false);

  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const result = useMemo(() => {
    if (!input.trim()) return { status: "empty" as const };
    const v = validateJson(input, { stripComments });
    if (!v.valid) return { status: "invalid" as const, error: v.error ?? "Invalid JSON" };
    const pretty = beautifyJson(input, { stripComments });
    return { status: "valid" as const, formatted: pretty.output || input };
  }, [input, stripComments]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Braces className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button>
              <Button variant="outline" size="sm" onClick={() => setInput(SAMPLE)}>Sample</Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Chars", value: String(input.length), tone: "muted" }]}
          right={[{
            label: "Status",
            value: result.status === "valid" ? "Valid ✓" : result.status === "invalid" ? "Invalid" : "Waiting",
            tone: result.status === "valid" ? "success" : result.status === "invalid" ? "error" : "muted",
          }]}
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">JSON input</p>
            <div className="flex items-center gap-2">
              <Switch id="strip-c" checked={stripComments} onCheckedChange={(v) => setStripComments(v === true)} />
              <Label htmlFor="strip-c" className="text-xs text-muted-foreground">Strip comments</Label>
            </div>
          </div>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false}
            className="min-h-[360px] flex-1 resize-none rounded-xl border border-cyan-500/25 bg-[#0d1117] p-4 font-mono text-[13px] leading-relaxed text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/30" />
        </div>
        <div className="flex flex-col gap-3">
          <div className={cn(
            "flex items-center gap-3 rounded-xl border px-4 py-3",
            result.status === "valid" && "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
            result.status === "invalid" && "border-rose-500/40 bg-rose-500/10 text-rose-400",
            result.status === "empty" && "border-border/60 bg-muted/20 text-muted-foreground",
          )}>
            {result.status === "valid" ? <CheckCircle2 className="size-5" /> : result.status === "invalid" ? <XCircle className="size-5" /> : <Braces className="size-5 opacity-50" />}
            <div>
              <p className="font-semibold">
                {result.status === "valid" ? "Valid JSON" : result.status === "invalid" ? "Invalid JSON" : "Paste JSON to validate"}
              </p>
              {result.status === "invalid" ? <p className="mt-0.5 text-sm opacity-90">{result.error}</p> : null}
            </div>
          </div>
          {result.status === "valid" && result.formatted ? (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-500">Formatted preview</p>
              <JsonHighlight value={result.formatted} />
            </div>
          ) : null}
        </div>
      </div>
    </ToolLayout>
  );
}
