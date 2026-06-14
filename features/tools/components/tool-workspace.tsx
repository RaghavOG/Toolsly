"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ToolDefinition } from "@/features/tools/types";
import { useAutoCopy } from "@/features/tools/hooks/use-auto-copy";
import { usePendingToolInput } from "@/features/tools/hooks/use-pending-tool-input";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import {
  countWords,
  decodeJwt,
  explainRegexLocally,
  formatJson,
  isFullUrl,
  parseCsv,
  parseUrl,
  testRegex,
  transformBase64,
  transformUrl,
  type DebugInfo,
} from "@/features/tools/logic/transforms";
import { CopyOutputBar } from "@/components/tools/copy-output-bar";
import { ToolSplitPane } from "@/components/tool-shell/tool-split-pane";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { explainWithAi } from "@/lib/intelligence/explain-output";
import { hasOpenAiConfigured } from "@/lib/storage/openai-settings";
import { setAutoCopy } from "@/lib/storage/tool-ux";
import { cn } from "@/lib/utils";

type ToolWorkspaceProps = {
  tool: ToolDefinition;
};

const SPLIT_LAYOUT_TOOLS = new Set([
  "json-formatter",
  "jwt-decoder",
  "csv-viewer",
  "base64",
  "url-encode",
  "word-counter",
  "regex-tester",
]);

function generateUuid(): string {
  return crypto.randomUUID();
}

function generatePassword(length = 16): string {
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  const values = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(values, (value) => charset[value % charset.length]).join("");
}

function DebugPanel({ debug }: { debug: DebugInfo }) {
  return (
    <div className="rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs">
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

function panelTextareaClass(split: boolean) {
  return cn(
    "font-mono",
    split ? "min-h-[200px] flex-1 lg:min-h-[min(60vh,480px)]" : "min-h-[160px]",
  );
}

export function ToolWorkspace({ tool }: ToolWorkspaceProps) {
  const { input: pendingInput, mode: pendingMode, wasAutoRouted } = usePendingToolInput(tool.slug);
  const autoCopy = useAutoCopy();

  const [input, setInput] = useState("");
  const [secondaryInput, setSecondaryInput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [generatedValue, setGeneratedValue] = useState("");
  const [debugMode, setDebugMode] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [runTick, setRunTick] = useState(0);
  const lastAutoCopied = useRef("");

  usePersistedToolState({
    slug: tool.slug,
    input,
    secondaryInput,
    mode,
    generatedValue,
    setInput,
    setSecondaryInput,
    setMode,
    setGeneratedValue,
    pendingInput,
    pendingMode,
  });

  const result = useMemo(() => {
    void runTick;
    switch (tool.slug) {
      case "json-formatter":
        return formatJson(input, debugMode);
      case "jwt-decoder":
        return decodeJwt(input);
      case "csv-viewer":
        return parseCsv(input);
      case "base64":
        return transformBase64(input, mode);
      case "url-encode":
        return isFullUrl(input) ? parseUrl(input) : transformUrl(input, mode);
      case "uuid-generator":
        return { output: generatedValue };
      case "word-counter":
        return countWords(input);
      case "password-generator":
        return { output: generatedValue };
      case "regex-tester":
        return testRegex(input, secondaryInput, debugMode);
      default:
        return { output: "This tool is coming soon." };
    }
  }, [tool.slug, input, secondaryInput, mode, generatedValue, debugMode, runTick]);

  const outputText = result.error ?? result.output;
  const canExplain = ["regex-tester", "jwt-decoder", "url-encode"].includes(tool.slug);

  const copyOutput = useCallback(() => {
    if (outputText) void navigator.clipboard.writeText(outputText);
  }, [outputText]);

  const runTool = useCallback(() => {
    if (tool.slug === "uuid-generator") setGeneratedValue(generateUuid());
    else if (tool.slug === "password-generator") setGeneratedValue(generatePassword());
    else setRunTick((t) => t + 1);
  }, [tool.slug]);

  useToolKeyboard({ onRun: runTool, onCopyOutput: copyOutput });

  useEffect(() => {
    if (!autoCopy || !result.output || result.error) return;
    if (result.output === lastAutoCopied.current) return;
    lastAutoCopied.current = result.output;
    void navigator.clipboard.writeText(result.output);
  }, [autoCopy, result.output, result.error]);

  const handleExplain = async () => {
    setIsExplaining(true);
    setExplanation(null);
    try {
      if (tool.slug === "regex-tester" && input) {
        const local = explainRegexLocally(input);
        if (hasOpenAiConfigured()) {
          const ai = await explainWithAi("regex pattern", `Pattern: ${input}\n\nExplain what this regex matches.`);
          setExplanation(ai ?? local);
        } else {
          setExplanation(local);
        }
      } else if (tool.slug === "jwt-decoder" && input) {
        const ai = hasOpenAiConfigured()
          ? await explainWithAi("JWT token", `Explain this JWT payload in plain English:\n${outputText}`)
          : null;
        setExplanation(ai ?? result.debug?.details?.join("\n") ?? "Add an OpenAI key for full JWT explanation.");
      } else if (tool.slug === "url-encode" && result.debug) {
        setExplanation(result.debug.details?.join("\n") ?? null);
      }
    } finally {
      setIsExplaining(false);
    }
  };

  const showTextInput = !["uuid-generator", "password-generator"].includes(tool.slug);
  const showModeToggle = ["base64", "url-encode"].includes(tool.slug) && !isFullUrl(input);
  const isGenerator = ["uuid-generator", "password-generator"].includes(tool.slug);
  const supportsDebug = ["json-formatter", "regex-tester"].includes(tool.slug);
  const isLive = !isGenerator;
  const useSplitLayout = SPLIT_LAYOUT_TOOLS.has(tool.slug);

  const statusBanner = wasAutoRouted ? (
    <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-accent-soft/40 px-3 py-2 text-sm text-muted-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
      Auto-routed — output updates as you type
    </div>
  ) : isLive ? (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-success" />
      Live — paste and see output instantly. Your input is saved locally.
    </div>
  ) : null;

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {supportsDebug ? (
          <Button
            variant={debugMode ? "default" : "outline"}
            size="sm"
            onClick={() => setDebugMode((v) => !v)}
          >
            Debug {debugMode ? "on" : "off"}
          </Button>
        ) : null}
        {canExplain ? (
          <Button variant="ghost" size="sm" onClick={() => void handleExplain()} disabled={isExplaining}>
            {isExplaining ? "Explaining…" : "Explain"}
          </Button>
        ) : null}
        <Label className="cursor-pointer gap-2 text-xs font-normal text-muted-foreground">
          <Checkbox checked={autoCopy} onCheckedChange={(checked) => setAutoCopy(checked === true)} />
          Auto-copy output
        </Label>
      </div>
      <p className="text-xs text-muted-foreground">
        <kbd className="rounded border border-border px-1 font-mono">Ctrl+Shift+C</kbd> copy
      </p>
    </div>
  );

  const modeToggle = showModeToggle ? (
    <div className="flex gap-2">
      <Button variant={mode === "encode" ? "default" : "outline"} size="sm" onClick={() => setMode("encode")}>
        Encode
      </Button>
      <Button variant={mode === "decode" ? "default" : "outline"} size="sm" onClick={() => setMode("decode")}>
        Decode
      </Button>
    </div>
  ) : null;

  const inputPanel = showTextInput ? (
  <>
    {modeToggle}
    <div className="flex flex-1 flex-col gap-2">
      <Label htmlFor="tool-input">
        {tool.slug === "regex-tester" ? "Regular expression" : "Input"}
      </Label>
      <Textarea
        id="tool-input"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder={tool.slug === "regex-tester" ? "/pattern/g" : "Paste or type here…"}
        className={panelTextareaClass(useSplitLayout)}
      />
    </div>
    {tool.slug === "regex-tester" ? (
      <div className="flex flex-col gap-2">
        <Label htmlFor="tool-secondary">Test string</Label>
        <Textarea
          id="tool-secondary"
          value={secondaryInput}
          onChange={(event) => setSecondaryInput(event.target.value)}
          placeholder="Text to test against…"
          className={cn(panelTextareaClass(useSplitLayout), useSplitLayout && "min-h-[120px] lg:min-h-[160px]")}
        />
      </div>
    ) : null}
  </>
  ) : null;

  const outputExtras = (
    <>
      {result.debug && debugMode ? <DebugPanel debug={result.debug} /> : null}
      {explanation ? (
        <div className="rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Explanation</p>
          <p className="whitespace-pre-wrap">{explanation}</p>
        </div>
      ) : null}
    </>
  );

  const outputPanel = (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor="tool-output">Output</Label>
        <CopyOutputBar output={result.output ? outputText : ""} onCopy={copyOutput} />
      </div>
      <Textarea
        id="tool-output"
        readOnly
        tabIndex={0}
        value={outputText}
        className={cn(panelTextareaClass(useSplitLayout), result.error && "text-destructive")}
      />
    </div>
  );

  if (isGenerator) {
    return (
      <div className="space-y-4">
        {statusBanner}
        {toolbar}
        <Button onClick={runTool}>Generate</Button>
        {outputPanel}
      </div>
    );
  }

  if (useSplitLayout) {
    return (
      <div className="space-y-4">
        {statusBanner}
        {toolbar}
        <ToolSplitPane
          input={inputPanel}
          output={
            <>
              {outputExtras}
              {outputPanel}
            </>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {statusBanner}
      {toolbar}
      {modeToggle}
      {inputPanel}
      {outputExtras}
      {outputPanel}
    </div>
  );
}
