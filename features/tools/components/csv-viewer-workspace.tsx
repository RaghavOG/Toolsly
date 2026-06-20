"use client";

import { useMemo, useState } from "react";
import { Table2 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { parseCsv } from "@/features/tools/logic/transforms";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatCard } from "@/components/tool-shell/tool-panels";
import { WorkspaceToolbarActions } from "@/components/tool-shell/workspace-toolbar-actions";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const SAMPLE = `name,email,role
Alice,alice@example.com,admin
Bob,bob@example.com,user
Carol,carol@example.com,editor`;

function parseRows(input: string): string[][] {
  const lines = input.trim().split(/\r?\n/).filter(Boolean);
  return lines.map((line) => {
    const cells: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') inQuotes = !inQuotes;
      else if (ch === "," && !inQuotes) { cells.push(current.trim()); current = ""; }
      else current += ch;
    }
    cells.push(current.trim());
    return cells;
  });
}

export function CsvViewerWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE);
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => parseCsv(input), [input]);
  const rows = useMemo(() => (input.trim() ? parseRows(input) : []), [input]);
  const [header, ...body] = rows;

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Table2 className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<WorkspaceToolbarActions tool={tool} output={result.output} onClear={() => setInput("")} downloadFilename="parsed.csv.txt" />} />}
      statusBar={<StatusBar left={[{ label: "Rows", value: String(rows.length), tone: "muted" }, { label: "Cols", value: String(header?.length ?? 0), tone: "muted" }]}
        right={[{ label: "Status", value: result.error ? "Error" : rows.length ? "Parsed ✓" : "Waiting", tone: result.error ? "error" : rows.length ? "success" : "muted" }]} />}
    >
      <div className="flex flex-col gap-4">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[120px] w-full rounded-xl border border-border/60 bg-[#0d1117] p-3 font-mono text-sm text-slate-200" />
        {result.error ? <p className="text-destructive">{result.error}</p> : rows.length > 0 ? (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label="Rows" value={rows.length} tone="cyan" />
              <StatCard label="Columns" value={header.length} tone="emerald" />
              <StatCard label="Data rows" value={body.length} tone="violet" />
            </div>
            <div className="overflow-auto rounded-xl border border-cyan-500/25 bg-[#0d1117]">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-cyan-500/20 bg-cyan-500/10">
                    {header.map((h) => <th key={h} className="px-4 py-2 font-semibold text-cyan-300">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {body.map((row, i) => (
                    <tr key={i} className="border-b border-border/20 last:border-0 hover:bg-white/5">
                      {row.map((cell, j) => <td key={j} className="px-4 py-2 font-mono text-slate-300">{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </div>
    </ToolLayout>
  );
}
