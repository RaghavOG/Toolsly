"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Eraser, Link2 } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { isFullUrl, transformUrl } from "@/features/tools/logic/transforms";
import { toolCategoryMap } from "@/features/tools/registry";
import { useAutoCopy } from "@/features/tools/hooks/use-auto-copy";
import { usePendingToolInput } from "@/features/tools/hooks/use-pending-tool-input";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import { ActionBar } from "@/components/tool-shell/action-bar";
import { CodeEditor } from "@/components/tool-shell/code-editor";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { UrlBreakdown } from "@/components/tool-shell/syntax-highlight";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { setAutoCopy } from "@/lib/storage/tool-ux";
import { useEditorPreferences } from "@/lib/stores/editor-preferences";
import { cn } from "@/lib/utils";

export function UrlEncodeWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const { input: pendingInput, mode: pendingMode } = usePendingToolInput(tool.slug);
  const autoCopy = useAutoCopy();
  const prefs = useEditorPreferences();

  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");

  usePersistedToolState({
    slug: tool.slug,
    input,
    secondaryInput: "",
    mode,
    generatedValue: "",
    setInput,
    setSecondaryInput: () => {},
    setMode,
    setGeneratedValue: () => {},
    pendingInput,
    pendingMode,
  });

  const urlParsed = useMemo(() => {
    if (!isFullUrl(input)) return null;
    try {
      const url = new URL(input.trim());
      return {
        protocol: url.protocol,
        host: url.host,
        pathname: url.pathname,
        search: url.search,
        params: [...url.searchParams.entries()] as [string, string][],
        hash: url.hash,
      };
    } catch {
      return null;
    }
  }, [input]);

  const { componentOutput, error } = useMemo(() => {
    if (!input.trim() || urlParsed) return { componentOutput: "", error: undefined };
    const result = transformUrl(input, mode);
    return { componentOutput: result.error ? "" : result.output, error: result.error };
  }, [input, mode, urlParsed]);

  const copyOutput = useCallback(() => {
    const text = urlParsed
      ? `${urlParsed.protocol}//${urlParsed.host}${urlParsed.pathname}${urlParsed.search}${urlParsed.hash}`
      : componentOutput;
    if (!text) return;
    void navigator.clipboard.writeText(text);
    toast.success("Copied");
  }, [componentOutput, urlParsed]);

  useEffect(() => {
    if (!autoCopy || error || !componentOutput) return;
    void navigator.clipboard.writeText(componentOutput);
  }, [autoCopy, componentOutput, error]);

  useToolKeyboard({ onCopyOutput: copyOutput });

  const showModeToggle = input.trim().length > 0 && !isFullUrl(input);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Link2 className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={copyOutput} disabled={!componentOutput && !urlParsed}>
                <Copy className="size-3.5" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={() => setInput("")}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
            </>
          }
        />
      }
      actionBar={
        <ActionBar
          items={
            showModeToggle
              ? [
                  { id: "encode", label: "Encode", active: mode === "encode", onClick: () => setMode("encode") },
                  { id: "decode", label: "Decode", active: mode === "decode", onClick: () => setMode("decode") },
                ]
              : []
          }
          trailing={
            <div className="flex items-center gap-2">
              <Switch
                id={`auto-copy-${tool.slug}`}
                checked={autoCopy}
                onCheckedChange={(v) => setAutoCopy(v === true)}
              />
              <Label htmlFor={`auto-copy-${tool.slug}`} className="text-xs font-normal text-muted-foreground">
                Auto-copy
              </Label>
            </div>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[
            {
              label: "Mode",
              value: urlParsed ? "URL parse" : mode === "encode" ? "Encode" : "Decode",
              tone: "muted",
            },
          ]}
          right={[
            {
              label: "Status",
              value: error ? "Error" : input.trim() ? "Ready ✓" : "Waiting",
              tone: error ? "error" : input.trim() ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="flex min-h-[380px] flex-col">
          <header className="mb-2">
            <h3 className="text-sm font-medium">Input</h3>
            <p className="text-xs text-muted-foreground">Full URL or component to encode/decode</p>
          </header>
          <CodeEditor
            value={input}
            onChange={setInput}
            language="plaintext"
            wordWrap={prefs.wrapLines}
            accent="cyan"
          />
          <div className="mt-2 flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setInput("")}>
              Clear
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setInput("https://toolsly-sage.vercel.app/search?q=hello world")}
            >
              Sample URL
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setInput("hello world & special=chars")}>
              Sample text
            </Button>
          </div>
        </section>

        <section className="flex min-h-[380px] flex-col">
          <header className="mb-2">
            <h3 className="text-sm font-medium">Output</h3>
            <p className="text-xs text-muted-foreground">
              {urlParsed ? "Parsed URL breakdown" : mode === "encode" ? "Percent-encoded" : "Decoded text"}
            </p>
          </header>

          {error ? (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          ) : null}

          {urlParsed ? (
            <UrlBreakdown {...urlParsed} />
          ) : componentOutput ? (
            <pre
              className={cn(
                "min-h-[320px] flex-1 overflow-auto rounded-lg border border-emerald-500/25 bg-[#0d1117] p-4",
                "font-mono text-lg leading-relaxed break-all text-emerald-400",
              )}
            >
              {componentOutput}
            </pre>
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/80 bg-muted/20 p-8 text-sm text-muted-foreground">
              Enter a URL or text to transform
            </div>
          )}
        </section>
      </div>
    </ToolLayout>
  );
}
