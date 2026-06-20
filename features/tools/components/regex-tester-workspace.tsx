"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, Regex } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { getRegexMatchList } from "@/features/tools/logic/tool-ui-helpers";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { MatchHighlight } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";

const SAMPLE_PATTERN = "\\d+";
const SAMPLE_TEXT = "Order 42 ships in 3 days. Ref #99.";

export function RegexTesterWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [pattern, setPattern] = useState(SAMPLE_PATTERN);
  const [text, setText] = useState(SAMPLE_TEXT);

  usePersistedToolState({
    slug: tool.slug,
    input: pattern,
    secondaryInput: text,
    mode: "encode",
    generatedValue: "",
    setInput: setPattern,
    setSecondaryInput: setText,
    setMode: () => {},
    setGeneratedValue: () => {},
    pendingInput: "",
    pendingMode: undefined,
  });

  const { matches, error } = useMemo(() => getRegexMatchList(pattern, text), [pattern, text]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Regex className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => { setPattern(""); setText(""); }}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setPattern(SAMPLE_PATTERN); setText(SAMPLE_TEXT); }}>
                Sample
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Matches", value: String(matches.length), tone: matches.length ? "success" : "muted" }]}
          right={[
            {
              label: "Status",
              value: error ? "Invalid pattern" : matches.length ? "Matches ✓" : pattern ? "No matches" : "Waiting",
              tone: error ? "error" : matches.length ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex flex-col gap-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-violet-500">Pattern</span>
            <input
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              spellCheck={false}
              placeholder="e.g. \\d+ or [a-z]+"
              className="w-full rounded-lg border border-violet-500/30 bg-[#0d1117] px-4 py-3 font-mono text-sm text-violet-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />
          </label>

          <div className="min-h-[280px] flex-1 rounded-lg border border-border/60 bg-[#0d1117] p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Test string</p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
              className="mb-3 h-24 w-full resize-none bg-transparent font-mono text-sm text-slate-400 focus:outline-none"
              placeholder="Text to match…"
            />
            <div className="rounded-md border border-border/40 bg-[#161b22] p-3">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-amber-500">Live preview</p>
              <MatchHighlight text={text} pattern={pattern} />
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Matches</p>
          {error ? (
            <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
          ) : matches.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border/80 px-3 py-6 text-center text-sm text-muted-foreground">
              {pattern ? "No matches" : "Enter a pattern"}
            </p>
          ) : (
            matches.map((m) => (
              <div key={`${m.index}-${m.position}`} className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-400">#{m.index}</span>
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      void navigator.clipboard.writeText(m.match);
                      toast.success("Copied match");
                    }}
                  >
                    <Copy className="size-3.5" />
                  </button>
                </div>
                <p className="mt-1 font-mono text-sm text-amber-200 break-all">&quot;{m.match}&quot;</p>
                <p className="mt-1 text-xs text-muted-foreground">index {m.position}</p>
                {m.groups.length > 0 ? (
                  <div className="mt-2 space-y-1 border-t border-border/40 pt-2">
                    {m.groups.map((g, gi) => (
                      <p key={gi} className="font-mono text-xs text-cyan-400">
                        group {gi + 1}: {g || "(empty)"}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>
            ))
          )}
        </aside>
      </div>
    </ToolLayout>
  );
}
