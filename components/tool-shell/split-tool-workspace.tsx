"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Copy, Eraser, Play } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { useAutoCopy } from "@/features/tools/hooks/use-auto-copy";
import { usePendingToolInput } from "@/features/tools/hooks/use-pending-tool-input";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import type { DebugInfo, TransformResult } from "@/features/tools/logic/transforms";
import { ActionBar, type ActionBarItem } from "@/components/tool-shell/action-bar";
import { CodeEditor, type CursorPosition } from "@/components/tool-shell/code-editor";
import { EditorPanel } from "@/components/tool-shell/editor-panel";
import { SplitView } from "@/components/tool-shell/split-view";
import { StatusBar, type StatusBarSection } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { setAutoCopy } from "@/lib/storage/tool-ux";
import { useEditorPreferences } from "@/lib/stores/editor-preferences";
import { cn } from "@/lib/utils";

export type TransformContext = {
  input: string;
  secondaryInput: string;
  mode: "encode" | "decode";
  debugMode: boolean;
};

export type SplitToolWorkspaceProps = {
  tool: ToolDefinition;
  icon: ReactNode;
  breadcrumb: { label: string; href?: string }[];
  transform: (ctx: TransformContext) => TransformResult;
  inputLanguage?: string;
  outputLanguage?: string;
  inputLabel?: string;
  inputHint?: string;
  sampleInput?: string;
  initialSecondaryInput?: string;
  secondaryInput?: {
    label: string;
    hint?: string;
    language?: string;
  };
  modeToggle?: {
    show: (input: string) => boolean;
    encodeLabel?: string;
    decodeLabel?: string;
  };
  actionItems?: ActionBarItem[];
  actionTrailing?: ReactNode;
  toolbarExtra?: ReactNode;
  primaryActionLabel?: string;
  supportsDebug?: boolean;
  supportsExplain?: boolean;
  onExplain?: (ctx: TransformContext, output: string, result: TransformResult) => Promise<string | null>;
  statusRight?: (ctx: {
    output: string;
    error?: string;
    durationMs: number | null;
    result: TransformResult;
  }) => StatusBarSection[];
  outputPanelActions?: ReactNode;
  downloadFileName?: string;
  /** Extra values that should trigger a re-run when changed (e.g. toggle options). */
  runDeps?: unknown[];
  /** Editor chrome accent — defaults from tool category */
  editorAccent?: "default" | "cyan" | "violet" | "emerald" | "amber";
  /** Custom output panel — when set, replaces the default read-only editor */
  renderOutput?: (ctx: {
    output: string;
    error?: string;
    result: TransformResult;
  }) => ReactNode;
};

function DebugPanel({ debug }: { debug: DebugInfo }) {
  return (
    <div className="mb-3 rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs">
      <p className="font-semibold text-primary">{debug.message}</p>
      {debug.line ? (
        <p className="mt-1 text-muted-foreground">
          Line {debug.line}, column {debug.column}
        </p>
      ) : null}
      {debug.details?.map((line) => (
        <p key={line} className="mt-1 whitespace-pre-wrap text-muted-foreground">
          {line}
        </p>
      ))}
    </div>
  );
}

export function SplitToolWorkspace({
  tool,
  icon,
  breadcrumb,
  transform,
  inputLanguage = "plaintext",
  outputLanguage = "plaintext",
  inputLabel = "Input",
  inputHint,
  sampleInput,
  initialSecondaryInput = "",
  secondaryInput,
  modeToggle,
  actionItems,
  actionTrailing,
  toolbarExtra,
  primaryActionLabel = "Run",
  supportsDebug = false,
  supportsExplain = false,
  onExplain,
  statusRight,
  outputPanelActions,
  downloadFileName,
  runDeps,
  editorAccent: editorAccentProp,
  renderOutput,
}: SplitToolWorkspaceProps) {
  const categoryAccent: Record<string, "cyan" | "violet" | "emerald" | "amber"> = {
    developer: "cyan",
    encoding: "violet",
    text: "emerald",
    security: "amber",
    productivity: "emerald",
  };
  const editorAccent = editorAccentProp ?? categoryAccent[tool.category] ?? "cyan";
  const { input: pendingInput, mode: pendingMode } = usePendingToolInput(tool.slug);
  const autoCopy = useAutoCopy();
  const prefs = useEditorPreferences();

  const [input, setInput] = useState("");
  const [secondary, setSecondary] = useState(initialSecondaryInput);
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [debugMode, setDebugMode] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [debug, setDebug] = useState<DebugInfo | undefined>();
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [inputCursor, setInputCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [outputCursor, setOutputCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const lastAutoCopied = useRef("");

  usePersistedToolState({
    slug: tool.slug,
    input,
    secondaryInput: secondary,
    mode,
    generatedValue: "",
    setInput,
    setSecondaryInput: setSecondary,
    setMode,
    setGeneratedValue: () => {},
    pendingInput,
    pendingMode,
  });

  const ctx: TransformContext = useMemo(
    () => ({ input, secondaryInput: secondary, mode, debugMode }),
    [input, secondary, mode, debugMode],
  );

  const runTransform = useCallback(() => {
    const started = performance.now();
    const result = transform(ctx);
    setDurationMs(performance.now() - started);
    setError(result.error);
    setDebug(result.debug);
    setOutput(result.error ? "" : result.output);
    if (result.error) toast.error(result.error);
  }, [ctx, transform]);

  useEffect(() => {
    runTransform();
  }, [input, secondary, mode, debugMode, ...(runDeps ?? [])]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!autoCopy || !output || error) return;
    if (output === lastAutoCopied.current) return;
    lastAutoCopied.current = output;
    void navigator.clipboard.writeText(output);
  }, [autoCopy, output, error]);

  const outputText = error ?? output;

  const copyOutput = useCallback(() => {
    if (!outputText) return;
    void navigator.clipboard.writeText(outputText);
    toast.success("Copied to clipboard");
  }, [outputText]);

  const clearInput = useCallback(() => {
    setInput("");
    setSecondary("");
    setOutput("");
    setError(undefined);
    setExplanation(null);
  }, []);

  const downloadOutput = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = downloadFileName ?? `${tool.slug}-output.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Download started");
  }, [output, downloadFileName, tool.slug]);

  useToolKeyboard({ onRun: runTransform, onCopyOutput: copyOutput });

  const handleExplain = async () => {
    if (!onExplain) return;
    setIsExplaining(true);
    setExplanation(null);
    try {
      const text = await onExplain(ctx, outputText, { output, error, debug });
      setExplanation(text);
    } finally {
      setIsExplaining(false);
    }
  };

  const showMode = modeToggle?.show(input) ?? false;

  const autoCopyToggle = (
    <div className="flex items-center gap-2">
      <Switch id={`auto-copy-${tool.slug}`} checked={autoCopy} onCheckedChange={(v) => setAutoCopy(v === true)} />
      <Label htmlFor={`auto-copy-${tool.slug}`} className="text-xs font-normal text-muted-foreground">
        Auto-copy
      </Label>
    </div>
  );

  const wrapToggle = (
    <div className="flex items-center gap-2">
      <Switch id={`wrap-${tool.slug}`} checked={prefs.wrapLines} onCheckedChange={(v) => prefs.setWrapLines(v === true)} />
      <Label htmlFor={`wrap-${tool.slug}`} className="text-xs font-normal text-muted-foreground">
        Wrap lines
      </Label>
    </div>
  );

  const defaultStatusRight: StatusBarSection[] = [
    { label: "Output", value: `Ln ${outputCursor.line}, Col ${outputCursor.column}` },
    {
      label: "Status",
      value: error ? "Error" : output ? "Ready ✓" : "Waiting",
      tone: error ? "error" : output ? "success" : "muted",
    },
    ...(durationMs !== null ? [{ label: "Time", value: `${durationMs.toFixed(2)} ms`, tone: "muted" as const }] : []),
  ];

  const modeItems: ActionBarItem[] = showMode
    ? [
        {
          id: "encode",
          label: modeToggle?.encodeLabel ?? "Encode",
          active: mode === "encode",
          onClick: () => setMode("encode"),
        },
        {
          id: "decode",
          label: modeToggle?.decodeLabel ?? "Decode",
          active: mode === "decode",
          onClick: () => setMode("decode"),
        },
      ]
    : [];

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={icon}
          breadcrumb={breadcrumb}
          actions={
            <>
              {supportsDebug ? (
                <Button variant={debugMode ? "default" : "outline"} size="sm" onClick={() => setDebugMode((v) => !v)}>
                  Debug {debugMode ? "on" : "off"}
                </Button>
              ) : null}
              {supportsExplain ? (
                <Button variant="ghost" size="sm" onClick={() => void handleExplain()} disabled={isExplaining}>
                  {isExplaining ? "Explaining…" : "Explain"}
                </Button>
              ) : null}
              {toolbarExtra}
              <Button variant="outline" size="sm" onClick={copyOutput} disabled={!outputText}>
                <Copy className="size-3.5" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={clearInput}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button size="sm" onClick={runTransform}>
                <Play className="size-3.5" />
                {primaryActionLabel}
              </Button>
            </>
          }
        />
      }
      actionBar={
        <ActionBar
          items={actionItems ?? modeItems}
          trailing={
            <>
              {autoCopyToggle}
              {wrapToggle}
              {actionTrailing}
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[
            { label: "Input", value: `Ln ${inputCursor.line}, Col ${inputCursor.column}` },
            { label: "Chars", value: String(input.length), tone: "muted" },
          ]}
          right={
            statusRight?.({ output, error, durationMs, result: { output, error, debug } }) ?? defaultStatusRight
          }
        />
      }
    >
      <SplitView
        left={
          <div className="flex h-full flex-col gap-4">
            <EditorPanel
              label={inputLabel}
              hint={inputHint}
              actions={
                <>
                  <Button variant="ghost" size="sm" onClick={clearInput}>
                    Clear
                  </Button>
                  {sampleInput ? (
                    <Button variant="ghost" size="sm" onClick={() => setInput(sampleInput)}>
                      Sample
                    </Button>
                  ) : null}
                </>
              }
            >
              <CodeEditor
                value={input}
                onChange={setInput}
                language={inputLanguage}
                wordWrap={prefs.wrapLines}
                accent={editorAccent}
                onCursorChange={setInputCursor}
              />
            </EditorPanel>
            {secondaryInput ? (
              <EditorPanel label={secondaryInput.label} hint={secondaryInput.hint}>
                <CodeEditor
                  value={secondary}
                  onChange={setSecondary}
                  language={secondaryInput.language ?? "plaintext"}
                  wordWrap={prefs.wrapLines}
                />
              </EditorPanel>
            ) : null}
          </div>
        }
        right={
          <EditorPanel
            label="Output"
            hint={error ? "Error" : output ? "Result" : "Waiting for input"}
            actions={
              outputPanelActions ?? (
                <>
                  <Button variant="ghost" size="sm" onClick={copyOutput} disabled={!outputText}>
                    <Copy className="size-3.5" />
                  </Button>
                  {downloadFileName ? (
                    <Button variant="ghost" size="sm" onClick={downloadOutput} disabled={!output}>
                      Download
                    </Button>
                  ) : null}
                </>
              )
            }
          >
            {debug && debugMode ? <DebugPanel debug={debug} /> : null}
            {explanation ? (
              <div className="mb-3 rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide">Explanation</p>
                <p className="whitespace-pre-wrap">{explanation}</p>
              </div>
            ) : null}
            {renderOutput && !error ? (
              renderOutput({ output, error, result: { output, error, debug } })
            ) : (
              <CodeEditor
                value={outputText}
                readOnly
                language={outputLanguage}
                wordWrap={prefs.wrapLines}
                accent={editorAccent === "cyan" ? "emerald" : editorAccent}
                onCursorChange={setOutputCursor}
                className={cn(error && "ring-1 ring-destructive/40")}
              />
            )}
          </EditorPanel>
        }
      />
    </ToolLayout>
  );
}
