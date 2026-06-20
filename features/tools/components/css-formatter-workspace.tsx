"use client";

import { useMemo, useState } from "react";
import { FileCode2 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { formatCss } from "@/features/tools/logic/code-formatters";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { WorkspaceToolbarActions } from "@/components/tool-shell/workspace-toolbar-actions";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = ".card{padding:1rem;margin:0 auto;background:#111;color:#fff;border-radius:8px}";

function highlightCss(code: string) {
  let depth = 0;
  return code.split(/(\{|\}|;|:|#[0-9a-fA-F]{3,8}|\b[\w-]+\b)/g).map((part, i) => {
    if (part === "{") { depth++; return <span key={i} className="text-amber-400">{part}</span>; }
    if (part === "}") { depth = Math.max(0, depth - 1); return <span key={i} className="text-amber-400">{part}</span>; }
    if (part === ":" || part === ";") return <span key={i} className="text-slate-500">{part}</span>;
    if (/^#[0-9a-fA-F]{3,8}$/.test(part)) return <span key={i} className="text-rose-400">{part}</span>;
    if (/^[\w-]+$/.test(part)) return <span key={i} className={depth === 0 ? "text-sky-400" : "text-cyan-300"}>{part}</span>;
    return <span key={i} className="text-slate-300">{part}</span>;
  });
}

export function CssFormatterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => formatCss(input), [input]);
  const output = result.error ? "" : result.output;

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<FileCode2 className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<WorkspaceToolbarActions tool={tool} output={output} onClear={() => setInput("")} />} />}
      statusBar={<StatusBar left={[{ label: "Lines", value: String(output.split("\n").length || 0), tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Formatted ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[320px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
        {result.error ? <p className="text-destructive">{result.error}</p> : (
          <pre className="min-h-[320px] overflow-auto rounded-xl border border-pink-500/30 bg-[#0d1117] p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap">{highlightCss(output)}</pre>
        )}
      </div>
    </ToolLayout>
  );
}
