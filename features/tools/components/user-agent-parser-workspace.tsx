"use client";

import { useMemo, useState } from "react";
import { Eraser, Globe, Monitor, Smartphone } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { parseUserAgentStructured } from "@/features/tools/logic/web-info";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatCard } from "@/components/tool-shell/tool-panels";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";

const SAMPLE_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36";

export function UserAgentParserWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState(SAMPLE_UA);
  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const info = useMemo(() => parseUserAgentStructured(input), [input]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Globe className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button>
              <Button variant="outline" size="sm" onClick={() => setInput(SAMPLE_UA)}>Sample</Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Device", value: info?.mobile ? "Mobile" : "Desktop", tone: "muted" }]}
          right={[{ label: "Status", value: info ? "Parsed ✓" : "Paste UA", tone: info ? "success" : "muted" }]}
        />
      }
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={3} spellCheck={false}
          placeholder="Paste User-Agent string"
          className="w-full resize-y rounded-xl border border-sky-500/30 bg-[#0d1117] px-4 py-3 font-mono text-xs leading-relaxed text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/40" />
        {info ? (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label="Browser" value={info.browser} tone="cyan" />
              <StatCard label="OS" value={info.os} tone="violet" />
              <StatCard label="Mobile" value={info.mobile ? "Yes" : "No"} tone={info.mobile ? "amber" : "emerald"} />
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-card/40 px-3 py-2 text-xs text-muted-foreground">
              {info.mobile ? <Smartphone className="size-4 text-amber-400" /> : <Monitor className="size-4 text-emerald-400" />}
              Parsed locally — nothing sent to a server
            </div>
          </>
        ) : null}
      </div>
    </ToolLayout>
  );
}
