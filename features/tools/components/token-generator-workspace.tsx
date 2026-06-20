"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Eraser, KeyRound, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { generateSecureToken, type TokenFormat } from "@/features/tools/logic/security-ops";
import { useAutoCopy } from "@/features/tools/hooks/use-auto-copy";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { ColorizedSecret } from "@/components/tool-shell/syntax-highlight";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { setAutoCopy } from "@/lib/storage/tool-ux";
import { cn } from "@/lib/utils";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const LENGTHS = [16, 32, 48, 64, 128] as const;

export function TokenGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const autoCopy = useAutoCopy();
  const [length, setLength] = useState(32);
  const [format, setFormat] = useState<TokenFormat>("hex");
  const [output, setOutput] = useState("");

  usePersistedToolState({
    slug: tool.slug, input: "", secondaryInput: "", mode: "encode", generatedValue: output,
    setInput: () => {}, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: setOutput,
    pendingInput: "", pendingMode: undefined,
  });

  const run = useCallback(() => {
    const v = generateSecureToken(length, format);
    setOutput(v);
    if (autoCopy) { void navigator.clipboard.writeText(v); toast.success("Copied"); }
  }, [autoCopy, format, length]);

  useEffect(() => { if (!output) run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<KeyRound className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<><Button variant="outline" size="sm" onClick={() => output && navigator.clipboard.writeText(output)} disabled={!output}><Copy className="size-3.5" />Copy</Button>
          <Button variant="outline" size="sm" onClick={() => setOutput("")}><Eraser className="size-3.5" />Clear</Button></>} />}
      statusBar={<StatusBar left={[{ label: "Format", value: format, tone: "muted" }]} right={[{ label: "Status", value: output ? "Generated ✓" : "Waiting", tone: output ? "success" : "muted" }]} />}
    >
      <div className="mx-auto max-w-2xl">
        <section className="rounded-xl border border-rose-500/25 bg-gradient-to-b from-rose-500/5 to-card">
          <button type="button" onClick={() => output && navigator.clipboard.writeText(output)} className="flex min-h-[180px] w-full flex-col items-center justify-center gap-2 px-6 py-8">
            {output ? <ColorizedSecret value={output} className="text-lg sm:text-xl" /> : <span className="text-muted-foreground">…</span>}
            <span className="text-xs text-muted-foreground">Click to copy</span>
          </button>
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 px-4 py-4">
            <div className="flex flex-wrap gap-1">{LENGTHS.map((n) => (
              <button key={n} type="button" onClick={() => setLength(n)} className={cn("rounded px-2 py-1 text-xs font-medium", length === n ? "bg-rose-600 text-white" : "bg-muted/60 text-muted-foreground")}>{n}</button>
            ))}</div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setFormat("hex")} className={cn("rounded px-2 py-1 text-xs", format === "hex" ? "bg-rose-600 text-white" : "text-muted-foreground")}>Hex</button>
              <button type="button" onClick={() => setFormat("base64url")} className={cn("rounded px-2 py-1 text-xs", format === "base64url" ? "bg-rose-600 text-white" : "text-muted-foreground")}>Base64URL</button>
              <Switch id="ac-tok" checked={autoCopy} onCheckedChange={(v) => setAutoCopy(v === true)} />
              <Label htmlFor="ac-tok" className="text-xs text-muted-foreground">Auto-copy</Label>
              <Button onClick={run} className="gap-1"><RefreshCw className="size-3.5" />New token</Button>
            </div>
          </footer>
        </section>
      </div>
    </ToolLayout>
  );
}
