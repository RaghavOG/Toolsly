"use client";

import { useMemo, useState } from "react";
import { Database } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { formatSql } from "@/features/tools/logic/formatters";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { WorkspaceToolbarActions } from "@/components/tool-shell/workspace-toolbar-actions";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = "select id, name from users where active = true order by created_at desc limit 10";

function highlightSql(code: string) {
  const keywords = new Set(["SELECT", "FROM", "WHERE", "ORDER", "BY", "GROUP", "LIMIT", "JOIN", "LEFT", "RIGHT", "INNER", "ON", "AND", "OR", "AS", "INSERT", "UPDATE", "DELETE", "INTO", "VALUES", "SET", "CREATE", "TABLE", "INDEX", "NULL", "NOT", "IN", "IS", "DISTINCT", "ASC", "DESC", "HAVING", "UNION", "ALL"]);
  return code.split(/(\b[A-Za-z_]+\b)/g).map((part, i) =>
    keywords.has(part.toUpperCase()) ? <span key={i} className="font-semibold text-violet-400">{part.toUpperCase()}</span> : <span key={i} className="text-emerald-300">{part}</span>,
  );
}

export function SqlFormatterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => formatSql(input), [input]);
  const output = result.error ? "" : result.output;

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Database className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<WorkspaceToolbarActions tool={tool} output={output} onClear={() => setInput("")} />} />}
      statusBar={<StatusBar left={[{ label: "Lines", value: String(output.split("\n").length || 0), tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Formatted ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[320px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
        {result.error ? <p className="text-destructive">{result.error}</p> : (
          <pre className="min-h-[320px] overflow-auto rounded-xl border border-violet-500/30 bg-[#0d1117] p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap">{highlightSql(output)}</pre>
        )}
      </div>
    </ToolLayout>
  );
}
