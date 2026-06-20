"use client";

import { useMemo, useState } from "react";
import { Eraser, Palette } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { parseColorAll } from "@/features/tools/logic/color-convert";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";

const SAMPLES = ["#06b6d4", "rgb(99, 102, 241)", "hsl(262, 83%, 58%)"];

export function ColorConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState("#06b6d4");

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

  const parsed = useMemo(() => parseColorAll(input), [input]);
  const error = input.trim() && !parsed ? "Use #hex, rgb(), or hsl()" : undefined;

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Palette className="size-5" />}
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
          left={[{ label: "RGB", value: parsed ? `${parsed.r}, ${parsed.g}, ${parsed.b}` : "—", tone: "muted" }]}
          right={[
            {
              label: "Status",
              value: error ? "Invalid" : parsed ? "Converted ✓" : "Enter color",
              tone: error ? "error" : parsed ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="mx-auto grid w-full max-w-2xl gap-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="#06b6d4 or rgb(…) or hsl(…)"
          className="w-full rounded-xl border border-border/60 bg-[#0d1117] px-4 py-3 font-mono text-lg text-foreground focus:outline-none focus:ring-2 focus:ring-accent/40"
        />

        <div className="flex flex-wrap gap-2">
          {SAMPLES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setInput(s)}
              className="rounded-md border border-border/60 px-2.5 py-1 font-mono text-xs text-muted-foreground hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>

        {parsed ? (
          <>
            <div
              className="flex h-40 items-end rounded-xl border border-border/60 p-4 shadow-inner"
              style={{ backgroundColor: parsed.hex }}
            >
              <span className="rounded-md bg-black/50 px-2 py-1 font-mono text-sm text-white backdrop-blur-sm">
                {parsed.hex}
              </span>
            </div>
            <div className="grid gap-2">
              <CopyChip label="HEX" value={parsed.hex} />
              <CopyChip label="RGB" value={parsed.rgb} />
              <CopyChip label="HSL" value={parsed.hsl} />
            </div>
          </>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : null}
      </div>
    </ToolLayout>
  );
}
