"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, Link2 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { buildUtmUrl } from "@/features/tools/logic/network-tools";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { CopyChip } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toolBreadcrumb } from "@/features/tools/components/tool-workspace-shared";

const FIELDS = [
  { key: "url", label: "Base URL", placeholder: "https://example.com/landing" },
  { key: "source", label: "utm_source", placeholder: "newsletter" },
  { key: "medium", label: "utm_medium", placeholder: "email" },
  { key: "campaign", label: "utm_campaign", placeholder: "spring_sale" },
  { key: "term", label: "utm_term", placeholder: "optional" },
  { key: "content", label: "utm_content", placeholder: "optional" },
] as const;

type UtmFields = Record<(typeof FIELDS)[number]["key"], string>;

export function UtmBuilderWorkspace({ tool }: { tool: ToolDefinition }) {
  const [fields, setFields] = useState<UtmFields>({
    url: "https://example.com/landing",
    source: "newsletter",
    medium: "email",
    campaign: "spring_sale",
    term: "",
    content: "",
  });

  const serialized = JSON.stringify(fields);
  usePersistedToolState({
    slug: tool.slug, input: serialized, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput: (v) => { try { setFields(JSON.parse(v) as UtmFields); } catch { /* */ } },
    setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const result = useMemo(
    () =>
      buildUtmUrl(fields.url, {
        source: fields.source,
        medium: fields.medium,
        campaign: fields.campaign,
        term: fields.term || undefined,
        content: fields.content || undefined,
      }),
    [fields],
  );
  const output = result.error ? "" : result.output;

  const params = output ? (() => { try { return new URL(output).searchParams; } catch { return null; } })() : null;

  return (
    <ToolLayout
      toolbar={<ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Link2 className="size-5" />} breadcrumb={toolBreadcrumb(tool)}
        actions={<><Button variant="outline" size="sm" onClick={() => output && navigator.clipboard.writeText(output)} disabled={!output}><Copy className="size-3.5" />Copy URL</Button>
          <Button variant="outline" size="sm" onClick={() => setFields({ url: "", source: "", medium: "", campaign: "", term: "", content: "" })}><Eraser className="size-3.5" />Clear</Button></>} />}
      statusBar={<StatusBar left={[{ label: "Params", value: params ? String([...params.keys()].filter((k) => k.startsWith("utm_")).length) : "0", tone: "muted" }]} right={[{ label: "Status", value: result.error ? "Error" : output ? "Built ✓" : "Waiting", tone: result.error ? "error" : output ? "success" : "muted" }]} />}
    >
      <div className="mx-auto grid max-w-2xl gap-6">
        <div className="grid gap-3 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <div key={f.key} className={f.key === "url" ? "sm:col-span-2" : ""}>
              <Label className="text-xs text-muted-foreground">{f.label}</Label>
              <Input value={fields[f.key]} onChange={(e) => setFields((prev) => ({ ...prev, [f.key]: e.target.value }))} placeholder={f.placeholder} className="mt-1 font-mono text-sm" />
            </div>
          ))}
        </div>
        {result.error ? <p className="text-destructive">{result.error}</p> : null}
        {output ? (
          <>
            <CopyChip label="Full URL" value={output} />
            {params ? (
              <div className="rounded-xl border border-cyan-500/25 bg-[#0d1117] p-4">
                <p className="mb-3 text-xs font-semibold uppercase text-cyan-400">UTM breakdown</p>
                <div className="space-y-2">
                  {[...params.entries()].filter(([k]) => k.startsWith("utm_")).map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-2 rounded-lg bg-cyan-500/5 px-3 py-2">
                      <span className="font-mono text-xs text-cyan-400">{k}</span>
                      <span className="font-mono text-sm text-slate-200">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </ToolLayout>
  );
}
