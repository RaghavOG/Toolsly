"use client";

import { useMemo, useState } from "react";
import { Code2 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { formatJavaScript } from "@/features/tools/logic/code-formatters";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { WorkspaceToolbarActions } from "@/components/tool-shell/workspace-toolbar-actions";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = "function greet(name){return `Hello, ${name}!`;}";

function highlightJs(code: string) {
  const keywords = new Set(["function", "return", "const", "let", "var", "if", "else", "for", "while", "async", "await", "class", "import", "export", "from", "new", "typeof", "instanceof"]);
  return code.split(/(`[^`]*`|"[^"]*"|'[^']*'|\b[A-Za-z_$][\w$]*\b|[{}()[\];,.]|\s+)/g).map((part, i) => {
    if (keywords.has(part)) return <span key={i} className="text-violet-400">{part}</span>;
    if (part.startsWith("`") || part.startsWith('"') || part.startsWith("'")) return <span key={i} className="text-emerald-400">{part}</span>;
    if (/^\d+$/.test(part)) return <span key={i} className="text-amber-400">{part}</span>;
    if (part === "{" || part === "}") return <span key={i} className="text-amber-300">{part}</span>;
    return <span key={i} className="text-slate-300">{part}</span>;
  });
}

export function JavascriptFormatterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => formatJavaScript(input), [input]);
  const output = result.error ? "" : result.output;

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Code2 className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<WorkspaceToolbarActions tool={tool} output={output} onClear={() => setInput("")} />} />}
      statusBar={<StatusBar left={[{ label: "Lines", value: String(output.split("\n").length || 0), tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Formatted ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[320px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
        {result.error ? <p className="text-destructive">{result.error}</p> : (
          <pre className="min-h-[320px] overflow-auto rounded-xl border border-yellow-500/30 bg-[#0d1117] p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap">{highlightJs(output)}</pre>
        )}
      </div>
    </ToolLayout>
  );
}
