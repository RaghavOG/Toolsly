"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Braces,
  CheckCircle2,
  Copy,
  Download,
  Eraser,
  FileJson,
  Minimize2,
  Sparkles,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { beautifyJson, minifyJson, validateJson } from "@/features/tools/logic/json-ops";
import { usePendingToolInput } from "@/features/tools/hooks/use-pending-tool-input";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import { ActionBar } from "@/components/tool-shell/action-bar";
import { CodeEditor, type CursorPosition } from "@/components/tool-shell/code-editor";
import { EditorPanel } from "@/components/tool-shell/editor-panel";
import { SplitView } from "@/components/tool-shell/split-view";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useEditorPreferences } from "@/lib/stores/editor-preferences";
import { cn } from "@/lib/utils";

const SAMPLE_JSON = `{
  "name": "Toolsly",
  "version": "1.0.0",
  "private": true,
  "features": ["json", "base64", "regex"],
  "config": { "theme": "dark", "autoFormat": true }
}`;

type JsonFormatterWorkspaceProps = {
  tool: ToolDefinition;
};

type ActiveAction = "format" | "validate" | "minify" | "sort";

export function JsonFormatterWorkspace({ tool }: JsonFormatterWorkspaceProps) {
  const { input: pendingInput, mode: pendingMode } = usePendingToolInput(tool.slug);
  const prefs = useEditorPreferences();

  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [activeAction, setActiveAction] = useState<ActiveAction>("format");
  const [inputCursor, setInputCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [outputCursor, setOutputCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [validation, setValidation] = useState<{ valid: boolean; error?: string }>({ valid: true });
  const [durationMs, setDurationMs] = useState<number | null>(null);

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

  const formatOptions = useMemo(
    () => ({
      indent: prefs.indentSize,
      sortKeys: prefs.sortKeys || activeAction === "sort",
      stripComments: prefs.removeComments,
    }),
    [prefs.indentSize, prefs.sortKeys, prefs.removeComments, activeAction],
  );

  const runTransform = useCallback(
    (action: ActiveAction = activeAction) => {
      const started = performance.now();

      if (action === "validate") {
        const result = validateJson(input, { stripComments: prefs.removeComments });
        setValidation(result);
        setDurationMs(performance.now() - started);
        if (result.valid) {
          toast.success("Valid JSON");
        } else {
          toast.error(result.error ?? "Invalid JSON");
        }
        return;
      }

      const result =
        action === "minify"
          ? minifyJson(input, { stripComments: prefs.removeComments })
          : beautifyJson(input, {
              ...formatOptions,
              sortKeys: action === "sort" ? true : formatOptions.sortKeys,
            });

      setDurationMs(performance.now() - started);
      setValidation(validateJson(input, { stripComments: prefs.removeComments }));

      if (result.error) {
        setOutput("");
        toast.error(result.error);
        return;
      }

      setOutput(result.output);
    },
    [activeAction, formatOptions, input, prefs.removeComments],
  );

  useEffect(() => {
    if (!input.trim()) {
      setOutput("");
      setValidation({ valid: true });
      return;
    }
    runTransform("format");
  }, [input, formatOptions.indent, formatOptions.sortKeys, formatOptions.stripComments]); // eslint-disable-line react-hooks/exhaustive-deps

  const copyOutput = useCallback(() => {
    if (!output) return;
    void navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  }, [output]);

  const clearInput = useCallback(() => {
    setInput("");
    setOutput("");
    setValidation({ valid: true });
  }, []);

  const downloadOutput = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "formatted.json";
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Download started");
  }, [output]);

  useToolKeyboard({
    onRun: () => runTransform(activeAction === "validate" ? "format" : activeAction),
    onCopyOutput: copyOutput,
  });

  const handlePasteFormat = useCallback(
    (value: string) => {
      setInput(value);
      if (prefs.autoFormatOnPaste && value.trim()) {
        requestAnimationFrame(() => runTransform("format"));
      }
    },
    [prefs.autoFormatOnPaste, runTransform],
  );

  const actionItems = [
    {
      id: "format",
      label: "Format & Beautify",
      icon: <Wand2 className="size-3.5" />,
      active: activeAction === "format",
      onClick: () => {
        setActiveAction("format");
        runTransform("format");
      },
    },
    {
      id: "validate",
      label: "Validate JSON",
      icon: <CheckCircle2 className="size-3.5" />,
      active: activeAction === "validate",
      onClick: () => {
        setActiveAction("validate");
        runTransform("validate");
      },
    },
    {
      id: "minify",
      label: "Minify",
      icon: <Minimize2 className="size-3.5" />,
      active: activeAction === "minify",
      onClick: () => {
        setActiveAction("minify");
        runTransform("minify");
      },
    },
    {
      id: "sort",
      label: "Sort Keys",
      icon: <Sparkles className="size-3.5" />,
      active: activeAction === "sort",
      onClick: () => {
        setActiveAction("sort");
        prefs.setSortKeys(true);
        runTransform("sort");
      },
    },
  ];

  const preferenceToggles = (
    <>
      <div className="flex items-center gap-2">
        <Switch
          id="wrap-lines"
          checked={prefs.wrapLines}
          onCheckedChange={(checked) => prefs.setWrapLines(checked)}
        />
        <Label htmlFor="wrap-lines" className="text-xs font-normal text-muted-foreground">
          Wrap lines
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch
          id="auto-format"
          checked={prefs.autoFormatOnPaste}
          onCheckedChange={(checked) => prefs.setAutoFormatOnPaste(checked)}
        />
        <Label htmlFor="auto-format" className="text-xs font-normal text-muted-foreground">
          Auto-format on paste
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch
          id="remove-comments"
          checked={prefs.removeComments}
          onCheckedChange={(checked) => prefs.setRemoveComments(checked)}
        />
        <Label htmlFor="remove-comments" className="text-xs font-normal text-muted-foreground">
          Remove comments
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch
          id="sort-keys"
          checked={prefs.sortKeys}
          onCheckedChange={(checked) => prefs.setSortKeys(checked)}
        />
        <Label htmlFor="sort-keys" className="text-xs font-normal text-muted-foreground">
          Sort keys
        </Label>
      </div>
    </>
  );

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Braces className="size-5" />}
          breadcrumb={[
            { label: "Developer", href: "/tools" },
            { label: "JSON" },
            { label: tool.name },
          ]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={copyOutput} disabled={!output}>
                <Copy className="size-3.5" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={clearInput}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button size="sm" onClick={() => runTransform("format")}>
                <Wand2 className="size-3.5" />
                Format
              </Button>
            </>
          }
        />
      }
      actionBar={<ActionBar items={actionItems} trailing={preferenceToggles} />}
      statusBar={
        <StatusBar
          left={[
            { label: "Input", value: `Ln ${inputCursor.line}, Col ${inputCursor.column}` },
            { label: "Chars", value: String(input.length), tone: "muted" },
          ]}
          right={[
            { label: "Output", value: `Ln ${outputCursor.line}, Col ${outputCursor.column}` },
            {
              label: "Status",
              value: validation.valid ? "Valid JSON ✓" : (validation.error ?? "Invalid"),
              tone: validation.valid ? "success" : "error",
            },
            ...(durationMs !== null
              ? [{ label: "Time", value: `${durationMs.toFixed(2)} ms`, tone: "muted" as const }]
              : []),
          ]}
        />
      }
    >
      <SplitView
        left={
          <EditorPanel
            label="Input"
            hint="JSON (auto-detected)"
            actions={
              <>
                <Button variant="ghost" size="sm" onClick={clearInput}>
                  Clear
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handlePasteFormat(SAMPLE_JSON)}>
                  Sample
                </Button>
              </>
            }
          >
            <CodeEditor
              value={input}
              onChange={setInput}
              language="json"
              wordWrap={prefs.wrapLines}
              minimap={false}
              accent="cyan"
              onCursorChange={setInputCursor}
            />
          </EditorPanel>
        }
        right={
          <EditorPanel
            label="Output"
            hint={output ? "Formatted JSON" : "Waiting for input"}
            actions={
              <>
                <Button variant="ghost" size="sm" onClick={copyOutput} disabled={!output}>
                  <Copy className="size-3.5" />
                </Button>
                <Button variant="ghost" size="sm" onClick={downloadOutput} disabled={!output}>
                  <Download className="size-3.5" />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <Button variant="ghost" size="sm">
                      <FileJson className="size-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => prefs.setIndentSize(2)}>2 spaces</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => prefs.setIndentSize(4)}>4 spaces</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => prefs.setIndentSize(8)}>8 spaces</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            }
          >
            <CodeEditor
              value={output}
              readOnly
              language="json"
              wordWrap={prefs.wrapLines}
              minimap={false}
              accent="emerald"
              onCursorChange={setOutputCursor}
              className={cn(!validation.valid && output === "" && "ring-1 ring-destructive/40")}
            />
          </EditorPanel>
        }
      />
    </ToolLayout>
  );
}
