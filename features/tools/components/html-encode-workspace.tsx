"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, Type } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { transformHtmlEntity } from "@/features/tools/logic/text-transforms";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SAMPLE = '<div class="title">Hello & "world"</div>';

function highlightHtmlEntities(text: string) {
  const parts = text.split(/(&[a-z#0-9]+;)/gi);
  return parts.map((part, i) =>
    /^&[a-z#0-9]+;$/i.test(part) ? (
      <span key={i} className="font-semibold text-rose-400">{part}</span>
    ) : (
      <span key={i} className="text-emerald-300">{part}</span>
    ),
  );
}

function highlightTags(text: string) {
  const parts = text.split(/(<[^>]+>)/g);
  return parts.map((part, i) =>
    part.startsWith("<") ? (
      <span key={i} className="text-sky-400">{part}</span>
    ) : (
      <span key={i} className="text-slate-300">{part}</span>
    ),
  );
}

export function HtmlEncodeWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState(SAMPLE);
  const [mode, setMode] = useState<"encode" | "decode">("encode");

  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode, generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const { output, error } = useMemo(() => {
    const r = transformHtmlEntity(input, mode);
    return { output: r.error ? "" : r.output, error: r.error };
  }, [input, mode]);

  const copy = () => {
    if (!output) return;
    void navigator.clipboard.writeText(output);
    toast.success("Copied");
  };

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Type className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={copy} disabled={!output}><Copy className="size-3.5" />Copy</Button>
              <Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Mode", value: mode === "encode" ? "Encode" : "Decode", tone: "muted" }]}
          right={[{ label: "Status", value: error ? "Error" : output ? "Ready ✓" : "Waiting", tone: error ? "error" : output ? "success" : "muted" }]}
        />
      }
    >
      <div className="flex flex-col gap-3">
        <div className="segmented-control w-fit">
          {(["encode", "decode"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)}
              className={cn("rounded-md px-3 py-1.5 text-xs font-medium capitalize", mode === m ? "bg-violet-600 text-white" : "text-muted-foreground")}>
              {m}
            </button>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Input</p>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false}
              className="min-h-[280px] w-full resize-none rounded-xl border border-sky-500/25 bg-[#0d1117] p-4 font-mono text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/30" />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Output</p>
            {error ? <p className="text-destructive">{error}</p> : (
              <pre className="min-h-[280px] overflow-auto rounded-xl border border-violet-500/30 bg-[#0d1117] p-4 font-mono text-sm leading-relaxed">
                {mode === "encode" ? highlightHtmlEntities(output) : highlightTags(output)}
              </pre>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
