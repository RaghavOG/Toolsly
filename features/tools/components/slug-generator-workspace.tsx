"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, Link2 } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { generateSlug } from "@/features/tools/logic/text-transforms";
import { toolCategoryMap } from "@/features/tools/registry";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";

export function SlugGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState("Toolsly Developer Utility Workspace");

  usePersistedToolState({
    slug: tool.slug, input, secondaryInput: "", mode: "encode", generatedValue: "",
    setInput, setSecondaryInput: () => {}, setMode: () => {}, setGeneratedValue: () => {},
    pendingInput: "", pendingMode: undefined,
  });

  const slug = useMemo(() => (input.trim() ? generateSlug(input).output : ""), [input]);

  const copy = () => {
    if (!slug) return;
    void navigator.clipboard.writeText(slug);
    toast.success("Copied slug");
  };

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar slug={tool.slug} title={tool.name} description={tool.description} icon={<Link2 className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={copy} disabled={!slug}><Copy className="size-3.5" />Copy</Button>
              <Button variant="outline" size="sm" onClick={() => setInput("")}><Eraser className="size-3.5" />Clear</Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Length", value: slug ? String(slug.length) : "—", tone: "muted" }]}
          right={[{ label: "Status", value: slug ? "Ready ✓" : "Type a title", tone: slug ? "success" : "muted" }]}
        />
      }
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Title or phrase"
          className="w-full rounded-xl border border-border/60 bg-card px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-accent/40" />
        <button type="button" onClick={() => void copy()} disabled={!slug}
          className="rounded-xl border border-violet-500/30 bg-gradient-to-b from-violet-500/10 to-card px-6 py-10 text-center transition-colors hover:bg-muted/10 disabled:opacity-50">
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-400">URL slug</p>
          <p className="mt-2 break-all font-mono text-3xl text-violet-300">{slug || "your-slug-here"}</p>
          <p className="mt-2 text-xs text-muted-foreground">Click to copy</p>
        </button>
      </div>
    </ToolLayout>
  );
}
