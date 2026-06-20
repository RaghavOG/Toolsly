"use client";

import { useMemo, useState } from "react";
import { Calendar, Eraser } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { calculateDate, type DateCalcOp } from "@/features/tools/logic/date-calc";
import { formatFriendlyDate } from "@/lib/editor/time-format";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const OPS: { id: DateCalcOp; label: string }[] = [
  { id: "add-days", label: "+ Days" },
  { id: "subtract-days", label: "− Days" },
  { id: "add-weeks", label: "+ Weeks" },
  { id: "diff-days", label: "Diff days" },
];

export function DateCalculatorWorkspace({ tool }: { tool: ToolDefinition }) {
  const today = new Date().toISOString().slice(0, 10);
  const week = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const [op, setOp] = useState<DateCalcOp>("add-days");
  const [dateA, setDateA] = useState(today);
  const [dateB, setDateB] = useState(week);
  const [amount, setAmount] = useState("7");

  usePersistedToolState({
    slug: tool.slug, input: dateA, secondaryInput: dateB, mode: "encode", generatedValue: "",
    setInput: setDateA, setSecondaryInput: setDateB, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const result = useMemo(
    () => (op === "diff-days" ? calculateDate(dateA, dateB, op) : calculateDate(dateA, amount, op)),
    [amount, dateA, dateB, op],
  );
  const output = result.error ? "" : result.output;
  const friendly = output && !output.match(/^\d+$/) ? (() => { try { return formatFriendlyDate(new Date(output)); } catch { return ""; } })() : "";

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Calendar className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<Button variant="outline" size="sm" onClick={() => { setDateA(today); setDateB(week); }}><Eraser className="size-3.5" />Reset</Button>} />}
      statusBar={<StatusBar left={[{ label: "Op", value: op, tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Done ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="mx-auto flex max-w-xl flex-col gap-4">
        <div className="flex flex-wrap gap-1.5">{OPS.map((o) => (
          <button key={o.id} type="button" onClick={() => setOp(o.id)} className={cn("rounded-md px-2.5 py-1 text-xs font-medium", op === o.id ? "bg-violet-600 text-white" : "bg-muted/60 text-muted-foreground")}>{o.label}</button>
        ))}</div>
        <input type="date" value={dateA.slice(0, 10)} onChange={(e) => setDateA(e.target.value)} className="rounded-lg border border-border/60 bg-card px-3 py-2" />
        {op === "diff-days" ? (
          <input type="date" value={dateB.slice(0, 10)} onChange={(e) => setDateB(e.target.value)} className="rounded-lg border border-border/60 bg-card px-3 py-2" />
        ) : (
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-24 rounded-lg border border-border/60 bg-card px-3 py-2 font-mono" />
        )}
        {result.error ? <p className="text-destructive">{result.error}</p> : null}
        {output ? (
          <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-6 py-8 text-center">
            <p className="font-mono text-3xl font-bold text-violet-300">{output}</p>
            {friendly ? <p className="mt-2 text-sm text-muted-foreground">{friendly}</p> : null}
            {!friendly && output ? <CopyChip label="Result" value={output} className="mt-4" /> : null}
          </div>
        ) : null}
      </div>
    </ToolLayout>
  );
}
