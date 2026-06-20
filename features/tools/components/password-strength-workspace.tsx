"use client";

import { useMemo, useState } from "react";
import { Eraser, ShieldCheck } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { analyzePasswordStrengthDetailed } from "@/features/tools/logic/security-ops";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { ColorizedSecret } from "@/components/tool-shell/syntax-highlight";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SCORE_COLORS = [
  "from-rose-500 to-rose-600",
  "from-orange-500 to-orange-600",
  "from-amber-500 to-amber-600",
  "from-emerald-500 to-emerald-600",
  "from-cyan-500 to-cyan-600",
];

const CHECKS = [
  { key: "hasLower" as const, label: "Lowercase", color: "text-emerald-400" },
  { key: "hasUpper" as const, label: "Uppercase", color: "text-sky-400" },
  { key: "hasDigit" as const, label: "Number", color: "text-amber-400" },
  { key: "hasSymbol" as const, label: "Symbol", color: "text-rose-400" },
];

export function PasswordStrengthWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [password, setPassword] = useState("");

  usePersistedToolState({
    slug: tool.slug, input: password, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput: setPassword, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const analysis = useMemo(() => analyzePasswordStrengthDetailed(password), [password]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<ShieldCheck className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={<Button variant="outline" size="sm" onClick={() => setPassword("")}><Eraser className="size-3.5" />Clear</Button>}
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Score", value: analysis ? `${analysis.score}/4` : "—", tone: "muted" }]}
          right={[{ label: "Status", value: analysis ? analysis.label : "Enter password", tone: analysis ? (analysis.score >= 3 ? "success" : "error") : "muted" }]}
        />
      }
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password to analyze"
          autoComplete="off"
          className="w-full rounded-xl border border-amber-500/30 bg-[#0d1117] px-4 py-3 font-mono text-lg text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/40" />

        {password && analysis ? (
          <>
            {password.length <= 32 ? <ColorizedSecret value={password} className="text-center text-xl" /> : null}
            <div className="overflow-hidden rounded-xl border border-border/60">
              <div className={cn("bg-gradient-to-r px-4 py-3 text-center text-sm font-bold text-white", SCORE_COLORS[analysis.score])}>
                {analysis.label} — {analysis.score}/4
              </div>
              <div className="flex h-2">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className={cn("flex-1", i <= analysis.score ? "bg-emerald-500" : "bg-muted")} />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CHECKS.map((c) => (
                <div key={c.key} className={cn("rounded-lg border px-3 py-2 text-center text-xs font-medium",
                  analysis[c.key] ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400" : "border-border/60 text-muted-foreground")}>
                  {c.label} {analysis[c.key] ? "✓" : "—"}
                </div>
              ))}
            </div>
            {analysis.feedback.length > 0 ? (
              <ul className="space-y-1 rounded-lg border border-border/60 bg-card/50 px-4 py-3 text-sm text-muted-foreground">
                {analysis.feedback.map((tip) => (
                  <li key={tip}>• {tip}</li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-sm text-emerald-400">Looks solid — good entropy and length.</p>
            )}
          </>
        ) : (
          <p className="text-center text-sm text-muted-foreground">Analysis runs live as you type</p>
        )}
      </div>
    </ToolLayout>
  );
}
