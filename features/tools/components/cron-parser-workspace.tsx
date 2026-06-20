"use client";

import { useMemo, useState } from "react";
import { Eraser, Terminal } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { parseCronFields } from "@/features/tools/logic/tool-ui-helpers";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SAMPLES = ["0 9 * * 1-5", "*/15 * * * *", "0 0 1 * *"];

const fieldTone: Record<string, string> = {
  cyan: "text-cyan-400 border-cyan-500/30",
  emerald: "text-emerald-400 border-emerald-500/30",
  amber: "text-amber-400 border-amber-500/30",
  violet: "text-violet-400 border-violet-500/30",
  rose: "text-rose-400 border-rose-500/30",
  sky: "text-sky-400 border-sky-500/30",
};

export function CronParserWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState("0 9 * * 1-5");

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

  const { fields, error, expression } = useMemo(() => parseCronFields(input), [input]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Terminal className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setInput("")}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              {SAMPLES.map((s) => (
                <Button key={s} variant="ghost" size="sm" onClick={() => setInput(s)}>
                  {s}
                </Button>
              ))}
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Fields", value: fields ? String(fields.length) : "—", tone: "muted" }]}
          right={[
            {
              label: "Status",
              value: error ? "Invalid" : fields ? "Parsed ✓" : "Enter cron",
              tone: error ? "error" : fields ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="min hour dom mon dow  —  e.g. 0 9 * * 1-5"
          spellCheck={false}
          className="w-full rounded-xl border border-amber-500/30 bg-[#0d1117] px-4 py-3 font-mono text-lg text-amber-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
        />

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        {fields && expression ? (
          <>
            <p className="font-mono text-sm text-muted-foreground">
              {fields.map((f) => (
                <span key={f.name} className={cn("mr-2", fieldTone[f.tone]?.split(" ")[0])}>
                  {f.value}
                </span>
              ))}
            </p>
            <div className="space-y-2">
              {fields.map((field) => (
                <div
                  key={field.name}
                  className={cn("flex flex-wrap items-baseline gap-3 rounded-lg border bg-card/50 px-4 py-3", fieldTone[field.tone])}
                >
                  <span className="w-28 shrink-0 text-xs font-bold uppercase tracking-wide">{field.name}</span>
                  <span className="font-mono text-sm font-semibold">{field.value}</span>
                  <span className="text-sm opacity-90">→ {field.description}</span>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </ToolLayout>
  );
}
