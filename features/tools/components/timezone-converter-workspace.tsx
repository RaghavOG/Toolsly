"use client";

import { useMemo, useState } from "react";
import { Clock3 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { COMMON_TIMEZONES, convertTimezone } from "@/features/tools/logic/timezone";
import { formatFriendlyDate } from "@/lib/editor/time-format";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

export function TimezoneConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(new Date().toISOString());
  const [fromZone, setFromZone] = useState("UTC");
  const [toZone, setToZone] = useState("America/New_York");
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });
  const result = useMemo(() => convertTimezone(input, fromZone, toZone), [input, fromZone, toZone]);
  const output = result.error ? "" : result.output;
  const friendly = output ? (() => { try { return formatFriendlyDate(new Date(output)); } catch { return output; } })() : "";

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Clock3 className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<Button variant="outline" size="sm" onClick={() => setInput(new Date().toISOString())}>Now</Button>} />}
      statusBar={<StatusBar left={[{ label: "Route", value: `${fromZone} → ${toZone}`, tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Converted ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="mx-auto grid max-w-2xl gap-4">
        <input value={input} onChange={(e) => setInput(e.target.value)} className="w-full rounded-xl border border-cyan-500/30 bg-[#0d1117] px-4 py-3 font-mono text-sm text-cyan-200 focus:outline-none" />
        <div className="grid gap-3 sm:grid-cols-2">
          <select value={fromZone} onChange={(e) => setFromZone(e.target.value)} className="rounded-lg border border-border/60 bg-card px-3 py-2 text-sm">{COMMON_TIMEZONES.map((z) => <option key={`f-${z}`} value={z}>{z}</option>)}</select>
          <select value={toZone} onChange={(e) => setToZone(e.target.value)} className="rounded-lg border border-border/60 bg-card px-3 py-2 text-sm">{COMMON_TIMEZONES.map((z) => <option key={`t-${z}`} value={z}>{z}</option>)}</select>
        </div>
        {result.error ? <p className="text-destructive">{result.error}</p> : null}
        {output ? (
          <>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-center">
              <p className="text-xs uppercase tracking-wide text-emerald-500">In {toZone}</p>
              <p className="mt-2 text-xl font-medium">{friendly}</p>
            </div>
            <CopyChip label="ISO output" value={output} />
          </>
        ) : null}
      </div>
    </ToolLayout>
  );
}
