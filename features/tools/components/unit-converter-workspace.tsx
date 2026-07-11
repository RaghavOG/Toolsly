"use client";

import { useMemo, useState } from "react";
import { Thermometer } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { convertUnit, UNIT_CATEGORIES, type UnitCategory } from "@/features/tools/logic/unit-convert";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const CATEGORIES: { id: UnitCategory; label: string }[] = [
  { id: "length", label: "Length" },
  { id: "weight", label: "Weight" },
  { id: "temperature", label: "Temp" },
  { id: "data", label: "Data" },
];

export function UnitConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [category, setCategory] = useState<UnitCategory>("length");
  const units = UNIT_CATEGORIES[category];
  const [fromUnit, setFromUnit] = useState(units[0].id);
  const [toUnit, setToUnit] = useState(units[1]?.id ?? units[0].id);
  const [input, setInput] = useState("100");

  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const result = useMemo(() => convertUnit(input, fromUnit, toUnit, category), [category, fromUnit, input, toUnit]);
  const output = result.error ? "" : result.output;
  const value = output.split("\n")[1]?.trim() ?? "";

  const pickCategory = (id: UnitCategory) => {
    setCategory(id);
    const next = UNIT_CATEGORIES[id];
    setFromUnit(next[0].id);
    setToUnit(next[1]?.id ?? next[0].id);
  };

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Thermometer className="size-5" />} breadcrumb={toolBreadcrumb(tool)} />}
      statusBar={<StatusBar left={[{ label: "Category", value: category, tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Converted ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="mx-auto flex max-w-xl flex-col gap-4">
        <div className="flex flex-wrap gap-1">{CATEGORIES.map((c) => (
          <button key={c.id} type="button" onClick={() => pickCategory(c.id)} className={cn("rounded px-2.5 py-1 text-xs font-medium", category === c.id ? "bg-orange-600 text-white" : "bg-muted/60 text-muted-foreground")}>{c.label}</button>
        ))}</div>
        <input value={input} onChange={(e) => setInput(e.target.value)} className="rounded-xl border border-orange-500/30 bg-[#0d1117] px-4 py-3 text-center font-mono text-2xl text-orange-200 focus:outline-none" />
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className="w-full min-w-0 max-w-full rounded-lg border border-border/60 bg-card px-3 py-2 text-sm">{units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}</select>
          <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className="w-full min-w-0 max-w-full rounded-lg border border-border/60 bg-card px-3 py-2 text-sm">{units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}</select>
        </div>
        {result.error ? <p className="text-destructive">{result.error}</p> : value ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-6 py-8 text-center">
            <p className="font-mono text-3xl font-bold text-emerald-300">{value}</p>
            <CopyChip label="Full result" value={output} className="mt-4" />
          </div>
        ) : null}
      </div>
    </ToolLayout>
  );
}
