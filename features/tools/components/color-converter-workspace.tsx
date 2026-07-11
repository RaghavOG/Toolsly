"use client";

import { useMemo, useState } from "react";
import { Eraser, Palette } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import {
  hslToRgbValues,
  parseColorAll,
  rgbToHex,
  rgbToHslValues,
} from "@/features/tools/logic/color-convert";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const SAMPLES = ["#06b6d4", "#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#ec4899"];
const PALETTE = [
  "#0f172a",
  "#334155",
  "#64748b",
  "#e2e8f0",
  "#ffffff",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
];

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
  const hsl = parsed ? rgbToHslValues(parsed) : { h: 0, s: 0, l: 50 };
  const error = input.trim() && !parsed ? "Use #hex, rgb(), or hsl()" : undefined;

  const setFromRgb = (r: number, g: number, b: number) => {
    setInput(rgbToHex({ r, g, b }));
  };

  const setFromHsl = (h: number, s: number, l: number) => {
    setInput(rgbToHex(hslToRgbValues(h, s, l)));
  };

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
            <Button variant="outline" size="sm" onClick={() => setInput("#06b6d4")}>
              <Eraser className="size-3.5" />
              Reset
            </Button>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[
            {
              label: "RGB",
              value: parsed ? `${parsed.r}, ${parsed.g}, ${parsed.b}` : "—",
              tone: "muted",
            },
          ]}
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
      <div className="mx-auto grid w-full max-w-2xl min-w-0 gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <input
            type="color"
            aria-label="Color picker"
            value={parsed?.hex ?? "#06b6d4"}
            onChange={(e) => setInput(e.target.value)}
            className="h-12 w-14 cursor-pointer rounded-lg border border-border bg-transparent p-1"
          />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="#06b6d4 or rgb(…) or hsl(…)"
            className="min-w-0 flex-1 rounded-xl border border-border/60 bg-[#0d1117] px-4 py-3 font-mono text-lg text-foreground focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Quick palette</Label>
          <div className="flex flex-wrap gap-2">
            {PALETTE.map((color) => (
              <button
                key={color}
                type="button"
                title={color}
                onClick={() => setInput(color)}
                className="size-8 rounded-md border border-border shadow-sm transition hover:scale-110"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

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
              className="flex h-36 items-end rounded-xl border border-border/60 p-4 shadow-inner"
              style={{ backgroundColor: parsed.hex }}
            >
              <span className="rounded-md bg-black/50 px-2 py-1 font-mono text-sm text-white backdrop-blur-sm">
                {parsed.hex}
              </span>
            </div>

            <div className="grid gap-4 rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-medium">RGB sliders</p>
              {(
                [
                  ["R", parsed.r, (v: number) => setFromRgb(v, parsed.g, parsed.b)],
                  ["G", parsed.g, (v: number) => setFromRgb(parsed.r, v, parsed.b)],
                  ["B", parsed.b, (v: number) => setFromRgb(parsed.r, parsed.g, v)],
                ] as const
              ).map(([label, value, onChange]) => (
                <label key={label} className="grid grid-cols-[2rem_1fr_3rem] items-center gap-3 text-sm">
                  <span className="font-mono text-muted-foreground">{label}</span>
                  <input
                    type="range"
                    min={0}
                    max={255}
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className="w-full accent-accent"
                  />
                  <span className="font-mono text-right">{value}</span>
                </label>
              ))}

              <p className="pt-2 text-sm font-medium">HSL sliders</p>
              {(
                [
                  ["H", hsl.h, 360, (v: number) => setFromHsl(v, hsl.s, hsl.l)],
                  ["S", hsl.s, 100, (v: number) => setFromHsl(hsl.h, v, hsl.l)],
                  ["L", hsl.l, 100, (v: number) => setFromHsl(hsl.h, hsl.s, v)],
                ] as const
              ).map(([label, value, max, onChange]) => (
                <label key={label} className="grid grid-cols-[2rem_1fr_3rem] items-center gap-3 text-sm">
                  <span className="font-mono text-muted-foreground">{label}</span>
                  <input
                    type="range"
                    min={0}
                    max={max}
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className="w-full accent-accent"
                  />
                  <span className="font-mono text-right">{value}</span>
                </label>
              ))}
            </div>

            <div className="grid min-w-0 gap-2">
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
