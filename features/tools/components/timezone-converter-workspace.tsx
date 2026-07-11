"use client";

import { useMemo, useState } from "react";
import { Clock3 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { COMMON_TIMEZONES, convertTimezoneDetailed } from "@/features/tools/logic/timezone";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function TimezoneConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(new Date().toISOString());
  const [fromZone, setFromZone] = useState("UTC");
  const [toZone, setToZone] = useState("America/New_York");

  usePersistedToolState({
    slug: tool.slug,
    input,
    secondaryInput: "",
    mode: "encode",
    generatedValue: "",
    setInput,
    setSecondaryInput: () => {},
    setMode: () => {},
    setGeneratedValue: () => {},
    pendingInput: "",
    pendingMode: undefined,
  });

  const { result, error } = useMemo(
    () => convertTimezoneDetailed(input, fromZone, toZone),
    [input, fromZone, toZone],
  );

  const localValue = useMemo(() => {
    const parsed = Date.parse(input);
    return Number.isNaN(parsed) ? "" : toLocalInputValue(new Date(parsed));
  }, [input]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Clock3 className="size-5" />}
          breadcrumb={toolBreadcrumb(tool)}
          actions={
            <Button variant="outline" size="sm" onClick={() => setInput(new Date().toISOString())}>
              Now
            </Button>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[
            {
              label: "Route",
              value: `${fromZone} → ${toZone}`,
              tone: "muted",
            },
          ]}
          right={[
            {
              label: "Status",
              value: error ? "Error" : result ? "Converted ✓" : "Waiting",
              tone: error ? "error" : result ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="mx-auto grid w-full max-w-2xl min-w-0 gap-4">
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="tz-iso">ISO / date string</Label>
            <input
              id="tz-iso"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full min-w-0 rounded-xl border border-cyan-500/30 bg-[#0d1117] px-4 py-3 font-mono text-sm text-cyan-200 focus:outline-none"
            />
          </div>
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="tz-local">Pick date & time</Label>
            <input
              id="tz-local"
              type="datetime-local"
              value={localValue}
              onChange={(e) => {
                if (!e.target.value) return;
                setInput(new Date(e.target.value).toISOString());
              }}
              className="w-full min-w-0 rounded-xl border border-border/60 bg-card px-3 py-3 text-sm focus:outline-none"
            />
          </div>
        </div>

        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="from-zone">From zone</Label>
            <select
              id="from-zone"
              value={fromZone}
              onChange={(e) => setFromZone(e.target.value)}
              className="w-full min-w-0 max-w-full rounded-lg border border-border/60 bg-card px-3 py-2 text-sm"
            >
              {COMMON_TIMEZONES.map((z) => (
                <option key={`f-${z}`} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="to-zone">To zone</Label>
            <select
              id="to-zone"
              value={toZone}
              onChange={(e) => setToZone(e.target.value)}
              className="w-full min-w-0 max-w-full rounded-lg border border-border/60 bg-card px-3 py-2 text-sm"
            >
              {COMMON_TIMEZONES.map((z) => (
                <option key={`t-${z}`} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        {result ? (
          <>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-center">
              <p className="text-xs uppercase tracking-wide text-emerald-500">In {toZone}</p>
              <p className="mt-2 break-words text-xl font-medium">{result.toLabel}</p>
            </div>
            <div className="grid min-w-0 gap-2">
              <CopyChip label={`From (${fromZone})`} value={result.fromLabel} mono={false} />
              <CopyChip label={`To (${toZone})`} value={result.toLabel} mono={false} />
              <CopyChip label="ISO UTC" value={result.isoUtc} />
              <CopyChip label="Unix ms" value={String(result.unixMs)} />
            </div>
            <div className="min-w-0 overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">Zone</th>
                    <th className="px-3 py-2 font-medium">Local time</th>
                  </tr>
                </thead>
                <tbody>
                  {result.allZones.map((entry) => (
                    <tr key={entry.zone} className="border-t border-border">
                      <td className="px-3 py-2 font-mono text-xs">{entry.zone}</td>
                      <td className="px-3 py-2 text-muted-foreground">{entry.label}</td>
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
