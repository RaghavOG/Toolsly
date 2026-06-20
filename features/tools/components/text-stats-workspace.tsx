"use client";

import { useMemo, useState } from "react";
import { Eraser, Text, Type } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { getTextStats } from "@/features/tools/logic/text-stats";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatCard } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";

const SAMPLE = "Toolsly helps developers work faster with local-first browser utilities.";

type Mode = "words" | "characters";

export function TextStatsWorkspace({ tool, mode }: { tool: ToolDefinition; mode: Mode }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState("");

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

  const stats = useMemo(() => getTextStats(input), [input]);
  const Icon = mode === "words" ? Type : Text;

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Icon className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setInput("")}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button variant="outline" size="sm" onClick={() => setInput(SAMPLE)}>
                Sample
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[
            {
              label: mode === "words" ? "Words" : "Chars",
              value: String(mode === "words" ? stats.words : stats.characters),
              tone: "success",
            },
          ]}
          right={[{ label: "Status", value: input.trim() ? "Live ✓" : "Paste text", tone: input.trim() ? "success" : "muted" }]}
        />
      }
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste or type text — stats update live"
          className="min-h-[160px] w-full resize-y rounded-xl border border-emerald-500/25 bg-[#0d1117] px-4 py-3 text-sm leading-relaxed text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        />

        {mode === "words" ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Words" value={stats.words} tone="emerald" />
            <StatCard label="Characters" value={stats.characters} tone="cyan" />
            <StatCard label="No spaces" value={stats.charactersNoSpaces} tone="violet" />
            <StatCard label="Lines" value={stats.lines} tone="amber" />
            <StatCard label="Reading time" value={`~${stats.readingMinutes} min`} hint="at 200 wpm" tone="rose" />
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Characters" value={stats.characters} tone="emerald" />
            <StatCard label="No spaces" value={stats.charactersNoSpaces} tone="cyan" />
            <StatCard label="No punctuation" value={stats.charactersNoPunctuation} tone="violet" />
            <StatCard label="UTF-8 bytes" value={stats.bytes} tone="amber" />
            <StatCard label="Lines" value={stats.lines} tone="rose" />
            <StatCard label="Paragraphs" value={stats.paragraphs} tone="default" />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
