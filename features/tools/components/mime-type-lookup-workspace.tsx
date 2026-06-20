"use client";

import { useMemo, useState } from "react";
import { Eraser, Globe } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { COMMON_MIME_EXTENSIONS, lookupMimeStructured } from "@/features/tools/logic/web-info";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";

const QUICK = ["json", "png", "pdf", "svg", "html", "js", "wasm", "mp4"];

export function MimeTypeLookupWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState("json");
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const { data, error } = useMemo(() => lookupMimeStructured(input), [input]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Globe className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={<Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button>}
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Known types", value: String(COMMON_MIME_EXTENSIONS.length), tone: "muted" }]}
          right={[{ label: "Status", value: error ? "Unknown" : data ? "Found ✓" : "Type ext or MIME", tone: error ? "error" : data ? "success" : "muted" }]}
        />
      }
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="json or application/json"
          className="w-full rounded-xl border border-emerald-500/30 bg-[#0d1117] px-4 py-3 font-mono text-lg text-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40" />
        <div className="flex flex-wrap gap-2">
          {QUICK.map((ext) => (
            <button key={ext} type="button" onClick={() => setInput(ext)}
              className="rounded-md border border-border/60 px-2.5 py-1 font-mono text-xs text-muted-foreground hover:text-foreground">.{ext}</button>
          ))}
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        {data?.extension && data.mime ? (
          <div className="grid gap-2">
            <CopyChip label="Extension" value={`.${data.extension}`} />
            <CopyChip label="MIME type" value={data.mime} />
          </div>
        ) : null}
        {data?.matches ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{data.matches.length} matches</p>
            {data.matches.map((m) => (
              <div key={m.extension} className="flex items-center gap-2 rounded-lg border border-border/60 bg-card/50 px-3 py-2 font-mono text-sm">
                <span className="text-cyan-400">.{m.extension}</span>
                <span className="text-muted-foreground">→</span>
                <span className="text-emerald-400">{m.mime}</span>
              </div>
            ))}
          </div>
        ) : null}
        {data?.mime && !data.extension ? (
          <CopyChip label="MIME" value={data.mime} />
        ) : null}
      </div>
    </ToolLayout>
  );
}
