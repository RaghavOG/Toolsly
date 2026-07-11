"use client";

import { useMemo, useState } from "react";
import { Clock3, Eraser, Zap } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { parseTimestampInput } from "@/features/tools/logic/timestamp";
import { formatFriendlyDate } from "@/lib/editor/time-format";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

function toLocalInputValue(ms: number): string {
  const date = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function TimestampConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState(String(Date.now()));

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

  const parsed = useMemo(() => parseTimestampInput(input), [input]);
  const error = input.trim() && !parsed ? "Could not parse — use Unix sec/ms or ISO date" : undefined;
  const localValue = parsed ? toLocalInputValue(parsed.ms) : "";

  const adjust = (deltaMs: number) => {
    const base = parsed?.ms ?? Date.now();
    setInput(String(base + deltaMs));
  };

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Clock3 className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setInput("")}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button variant="outline" size="sm" onClick={() => setInput(String(Date.now()))}>
                <Zap className="size-3.5" />
                Now
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Ms", value: parsed ? String(parsed.ms) : "—", tone: "muted" }]}
          right={[
            {
              label: "Status",
              value: error ? "Invalid" : parsed ? "Parsed ✓" : "Enter timestamp",
              tone: error ? "error" : parsed ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="mx-auto flex w-full max-w-2xl min-w-0 flex-col gap-4">
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="ts-raw">Unix / ISO</Label>
            <input
              id="ts-raw"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Unix timestamp, ms, or ISO date"
              className="w-full min-w-0 rounded-xl border border-cyan-500/30 bg-[#0d1117] px-4 py-3 font-mono text-lg text-cyan-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
            />
          </div>
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="ts-local">Pick date & time</Label>
            <input
              id="ts-local"
              type="datetime-local"
              value={localValue}
              onChange={(e) => {
                if (!e.target.value) return;
                setInput(String(new Date(e.target.value).getTime()));
              }}
              className="w-full min-w-0 rounded-xl border border-border/60 bg-card px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => adjust(-60_000)}>
            −1 min
          </Button>
          <Button variant="outline" size="sm" onClick={() => adjust(60_000)}>
            +1 min
          </Button>
          <Button variant="outline" size="sm" onClick={() => adjust(-3_600_000)}>
            −1 hour
          </Button>
          <Button variant="outline" size="sm" onClick={() => adjust(3_600_000)}>
            +1 hour
          </Button>
          <Button variant="outline" size="sm" onClick={() => adjust(-86_400_000)}>
            −1 day
          </Button>
          <Button variant="outline" size="sm" onClick={() => adjust(86_400_000)}>
            +1 day
          </Button>
        </div>

        {error ? (
          <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        ) : null}

        {parsed ? (
          <>
            <div className="rounded-xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/10 to-card px-5 py-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-cyan-500">
                Human readable
              </p>
              <p className="mt-2 break-words text-xl font-medium text-foreground">
                {formatFriendlyDate(new Date(parsed.ms))}
              </p>
            </div>
            <div className="grid min-w-0 gap-2">
              <CopyChip label="Friendly" value={formatFriendlyDate(new Date(parsed.ms))} />
              <CopyChip label="ISO 8601" value={parsed.iso} />
              <CopyChip label="UTC" value={parsed.utc} />
              <CopyChip label="Local" value={new Date(parsed.ms).toString()} mono={false} />
              <CopyChip label="Unix seconds" value={String(parsed.unixSeconds)} />
              <CopyChip label="Unix milliseconds" value={String(parsed.unixMillis)} />
            </div>
          </>
        ) : (
          <p className="text-center text-sm text-muted-foreground">
            Paste a timestamp, pick a date, or click Now
          </p>
        )}
      </div>
    </ToolLayout>
  );
}
