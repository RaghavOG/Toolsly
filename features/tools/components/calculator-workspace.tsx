"use client";

import { useEffect, useState } from "react";
import { Calculator as CalculatorIcon, Delete } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";
import { evaluate } from "@/features/tools/logic/calculator";

const KEYS = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "=", "+"];

export function CalculatorWorkspace({ tool }: { tool: ToolDefinition }) {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("");

  function press(key: string) {
    if (key === "=") {
      setResult(evaluate(expression));
      return;
    }
    if (result && /^\d/.test(key)) {
      setExpression(key);
      setResult("");
      return;
    }
    setResult("");
    setExpression((current) => /[+−×÷]/.test(key) && /[+−×÷]$/.test(current)
      ? current.slice(0, -1) + key
      : current + key);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const key = event.key;
      if (/^\d$/.test(key)) press(key);
      else if (key === ".") press(".");
      else if (key === "+") press("+");
      else if (key === "-") press("−");
      else if (key === "*") press("×");
      else if (key === "/") press("÷");
      else if (key === "Enter" || key === "=") press("=");
      else if (key === "Backspace") setExpression((v) => v.slice(0, -1));
      else if (key === "Escape") { setExpression(""); setResult(""); }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expression, result]);

  return (
    <ToolLayout toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<CalculatorIcon className="size-5" />} breadcrumb={toolBreadcrumb(tool)} />}>
      <div className="mx-auto w-full max-w-sm rounded-xl border border-border/60 bg-card p-4">
        <p className="mb-3 text-center text-xs text-muted-foreground">Test page made by a Harness agent</p>
        <output aria-live="polite" aria-label="Calculator display" className="mb-3 flex min-h-24 flex-col items-end justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/50 px-4 py-3 font-mono">
          <span className="max-w-full break-all text-sm text-muted-foreground">{expression || "0"}</span>
          <span className="max-w-full break-all text-3xl font-semibold">{result || expression || "0"}</span>
        </output>
        <div className="mb-2 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { setExpression(""); setResult(""); }} className="rounded-lg bg-muted py-3 text-sm font-medium">Clear</button>
          <button type="button" aria-label="Delete last character" onClick={() => { setExpression((value) => value.slice(0, -1)); setResult(""); }} className="flex items-center justify-center rounded-lg bg-muted py-3"><Delete className="size-4" /></button>
        </div>
        <div className="grid grid-cols-4 gap-2">{KEYS.map((key) => (
          <button key={key} type="button" onClick={() => press(key)} className={`rounded-lg py-4 font-mono text-lg transition-colors hover:bg-violet-500/20 ${key === "=" ? "bg-violet-600 text-white hover:bg-violet-500" : "bg-muted/60"}`}>
            {key}
          </button>
        ))}</div>
        {result && !result.includes("Error") && result !== "Cannot divide by zero" ? <div className="mt-3 text-center"><CopyChip label="Copy result" value={result} /></div> : null}
      </div>
    </ToolLayout>
  );
}
