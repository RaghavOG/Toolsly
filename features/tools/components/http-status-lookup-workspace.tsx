"use client";

import { useMemo, useState } from "react";
import { Eraser, Globe } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { getHttpStatusInfo } from "@/features/tools/logic/tool-ui-helpers";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const QUICK_CODES = [200, 201, 301, 400, 401, 403, 404, 422, 429, 500, 502, 503];

const toneStyles = {
  info: "border-sky-500/40 bg-sky-500/10 text-sky-400",
  success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  redirect: "border-violet-500/40 bg-violet-500/10 text-violet-400",
  warning: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  error: "border-rose-500/40 bg-rose-500/10 text-rose-400",
};

export function HttpStatusLookupWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState("404");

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

  const { data, error } = useMemo(() => getHttpStatusInfo(input), [input]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Globe className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <Button variant="outline" size="sm" onClick={() => setInput("")}>
              <Eraser className="size-3.5" />
              Clear
            </Button>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Code", value: data ? String(data.code) : "—", tone: "muted" }]}
          right={[
            {
              label: "Status",
              value: error ? "Invalid" : data ? "Found ✓" : "Enter code",
              tone: error ? "error" : data ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <input
          type="number"
          min={100}
          max={599}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="HTTP status code"
          className="w-full rounded-xl border border-border/60 bg-[#0d1117] px-4 py-3 text-center font-mono text-3xl text-foreground focus:outline-none focus:ring-2 focus:ring-accent/40"
        />

        <div className="flex flex-wrap justify-center gap-2">
          {QUICK_CODES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setInput(String(code))}
              className="rounded-md border border-border/60 px-2.5 py-1 font-mono text-xs text-muted-foreground hover:border-accent/40 hover:text-foreground"
            >
              {code}
            </button>
          ))}
        </div>

        {error ? <p className="text-center text-sm text-destructive">{error}</p> : null}

        {data ? (
          <div className={cn("rounded-2xl border px-8 py-10 text-center", toneStyles[data.tone])}>
            <p className="font-mono text-6xl font-bold tabular-nums">{data.code}</p>
            <p className="mt-3 text-2xl font-semibold">{data.message}</p>
            <p className="mt-2 text-sm uppercase tracking-wide opacity-80">{data.category}</p>
          </div>
        ) : null}
      </div>
    </ToolLayout>
  );
}
