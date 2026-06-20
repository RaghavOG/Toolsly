"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Clock, Copy, Eraser, KeyRound, Shield } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { parseJwt } from "@/features/tools/logic/jwt-decode";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePendingToolInput } from "@/features/tools/hooks/use-pending-tool-input";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import { JsonHighlight, JwtPartInput } from "@/components/tool-shell/syntax-highlight";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

export function JwtDecoderWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const { input: pendingInput, mode: pendingMode } = usePendingToolInput(tool.slug);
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
    pendingInput,
    pendingMode,
  });

  const parsed = useMemo(() => parseJwt(input), [input]);

  const copyAll = useCallback(() => {
    if (!parsed.data) return;
    const text = [
      JSON.stringify(parsed.data.header, null, 2),
      JSON.stringify(parsed.data.payload, null, 2),
      parsed.data.signature,
    ].join("\n\n");
    void navigator.clipboard.writeText(text);
    toast.success("Copied decoded JWT");
  }, [parsed.data]);

  useToolKeyboard({ onCopyOutput: copyAll });

  const toneClass = {
    success: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    warning: "text-amber-400 border-amber-500/30 bg-amber-500/10",
    error: "text-rose-400 border-rose-500/30 bg-rose-500/10",
    muted: "text-slate-400 border-border/60 bg-muted/30",
  };

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<KeyRound className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={copyAll} disabled={!parsed.data}>
                <Copy className="size-3.5" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={() => setInput("")}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button variant="outline" size="sm" onClick={() => setInput(SAMPLE_JWT)}>
                Sample
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Parts", value: input.trim() ? String(input.trim().split(".").length) : "—", tone: "muted" }]}
          right={[
            {
              label: "Status",
              value: parsed.error ? "Invalid" : parsed.data ? "Decoded ✓" : "Paste a token",
              tone: parsed.error ? "error" : parsed.data ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <section className="flex min-h-[420px] flex-col">
          <header className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium">Token</h3>
              <p className="text-xs text-muted-foreground">Header · Payload · Signature</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setInput(SAMPLE_JWT)}>
              Sample
            </Button>
          </header>
          <JwtPartInput value={input} onChange={setInput} />
        </section>

        <section className="flex min-h-[420px] flex-col gap-3 overflow-auto">
          {parsed.error ? (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {parsed.error}
            </div>
          ) : null}

          {!parsed.data && !parsed.error ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-border/80 bg-muted/20 p-8 text-center">
              <Shield className="mb-3 size-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Paste a JWT to inspect header, payload, and timing claims</p>
            </div>
          ) : null}

          {parsed.data ? (
            <>
              {parsed.data.timeClaims.length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {parsed.data.timeClaims.map((claim) => (
                    <div
                      key={claim.claim}
                      className={cn("rounded-lg border px-3 py-2.5", toneClass[claim.tone])}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide">
                        <Clock className="size-3.5" />
                        {claim.label}
                      </div>
                      <p className="mt-1 text-sm font-medium">{claim.friendly}</p>
                      <p className="mt-0.5 text-xs opacity-90">{claim.relative}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              {parsed.data.standardClaims.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {parsed.data.standardClaims.map((c) => (
                    <span
                      key={c.key}
                      className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-card px-2.5 py-1 text-xs"
                    >
                      <span className="font-semibold text-cyan-500">{c.key}</span>
                      <span className="text-muted-foreground">:</span>
                      <span className="text-foreground">{c.value}</span>
                    </span>
                  ))}
                </div>
              ) : null}

              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-cyan-500">Header</p>
                <JsonHighlight value={parsed.data.header} />
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-500">Payload</p>
                <JsonHighlight value={parsed.data.payload} />
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-amber-500">Signature</p>
                <pre className="overflow-auto rounded-lg border border-amber-500/20 bg-[#0d1117] p-3 font-mono text-xs leading-relaxed break-all text-amber-300">
                  {parsed.data.signature}
                </pre>
              </div>
            </>
          ) : null}
        </section>
      </div>
    </ToolLayout>
  );
}
