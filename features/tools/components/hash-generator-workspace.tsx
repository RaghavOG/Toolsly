"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Eraser, Hash, Play, Upload } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { usePendingToolInput } from "@/features/tools/hooks/use-pending-tool-input";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import { formatHashOutput, hashFile, hashTextAll } from "@/features/tools/logic/hashes";
import { toolCategoryMap } from "@/features/tools/registry";
import { CodeEditor, type CursorPosition } from "@/components/tool-shell/code-editor";
import { EditorPanel } from "@/components/tool-shell/editor-panel";
import { SplitView } from "@/components/tool-shell/split-view";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useEditorPreferences } from "@/lib/stores/editor-preferences";

const SAMPLE = "Hello, Toolsly!";

export function HashGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const { input: pendingInput, mode: pendingMode } = usePendingToolInput(tool.slug);
  const prefs = useEditorPreferences();
  const fileRef = useRef<HTMLInputElement>(null);

  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [fileLabel, setFileLabel] = useState<string | null>(null);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [inputCursor, setInputCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [outputCursor, setOutputCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [liveHash, setLiveHash] = useState(true);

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

  const runHash = useCallback(async () => {
    if (fileLabel) return;
    if (!input.trim()) {
      setOutput("");
      setError(undefined);
      return;
    }

    const started = performance.now();
    try {
      const hashes = await hashTextAll(input);
      setDurationMs(performance.now() - started);
      setError(undefined);
      setOutput(formatHashOutput(hashes));
    } catch (err) {
      setDurationMs(performance.now() - started);
      const message = err instanceof Error ? err.message : "Hashing failed.";
      setError(message);
      setOutput("");
      toast.error(message);
    }
  }, [input, fileLabel]);

  const runFileHash = useCallback(async (file: File) => {
    const started = performance.now();
    try {
      const hashes = await hashFile(file);
      setDurationMs(performance.now() - started);
      setError(undefined);
      setOutput(formatHashOutput(hashes));
      setFileLabel(file.name);
      setInput("");
    } catch (err) {
      const message = err instanceof Error ? err.message : "File hashing failed.";
      setError(message);
      toast.error(message);
    }
  }, []);

  useEffect(() => {
    if (!liveHash || fileLabel) return;
    void runHash();
  }, [input, liveHash, fileLabel, runHash]);

  const copyOutput = useCallback(() => {
    if (!output) return;
    void navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  }, [output]);

  const clearInput = useCallback(() => {
    setInput("");
    setOutput("");
    setError(undefined);
    setFileLabel(null);
    if (fileRef.current) fileRef.current.value = "";
  }, []);

  useToolKeyboard({ onRun: () => void runHash(), onCopyOutput: copyOutput });

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Hash className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                <Upload className="size-3.5" />
                Hash file
              </Button>
              <Button variant="outline" size="sm" onClick={copyOutput} disabled={!output}>
                <Copy className="size-3.5" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={clearInput}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button size="sm" onClick={() => void runHash()} disabled={Boolean(fileLabel)}>
                <Play className="size-3.5" />
                Hash
              </Button>
            </>
          }
        />
      }
      actionBar={
        <div className="flex items-center gap-4 px-1 py-2">
          <div className="flex items-center gap-2">
            <Switch id="live-hash" checked={liveHash} onCheckedChange={(v) => setLiveHash(v === true)} />
            <Label htmlFor="live-hash" className="text-xs font-normal text-muted-foreground">
              Live hash
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="wrap-hash"
              checked={prefs.wrapLines}
              onCheckedChange={(v) => prefs.setWrapLines(v === true)}
            />
            <Label htmlFor="wrap-hash" className="text-xs font-normal text-muted-foreground">
              Wrap lines
            </Label>
          </div>
        </div>
      }
      statusBar={
        <StatusBar
          left={[
            { label: "Source", value: fileLabel ?? `Ln ${inputCursor.line}, Col ${inputCursor.column}` },
            { label: "Chars", value: fileLabel ? "file" : String(input.length), tone: "muted" },
          ]}
          right={[
            { label: "Output", value: `Ln ${outputCursor.line}, Col ${outputCursor.column}` },
            {
              label: "Status",
              value: error ? "Error" : output ? "Hashed ✓" : "Waiting",
              tone: error ? "error" : output ? "success" : "muted",
            },
            ...(durationMs !== null
              ? [{ label: "Time", value: `${durationMs.toFixed(2)} ms`, tone: "muted" as const }]
              : []),
          ]}
        />
      }
    >
      <input
        ref={fileRef}
        type="file"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void runFileHash(file);
        }}
      />
      <SplitView
        left={
          <EditorPanel
            label="Input"
            hint={fileLabel ? `File: ${fileLabel}` : "Text to hash (SHA-1, SHA-256, SHA-384, SHA-512)"}
            actions={
              <>
                <Button variant="ghost" size="sm" onClick={clearInput}>
                  Clear
                </Button>
                <Button variant="ghost" size="sm" onClick={() => { setFileLabel(null); setInput(SAMPLE); }}>
                  Sample
                </Button>
              </>
            }
          >
            <CodeEditor
              value={fileLabel ? `# File mode: ${fileLabel}\n# Upload a new file or clear to type text.` : input}
              onChange={fileLabel ? undefined : setInput}
              readOnly={Boolean(fileLabel)}
              language="plaintext"
              wordWrap={prefs.wrapLines}
              minimap={false}
              onCursorChange={setInputCursor}
            />
          </EditorPanel>
        }
        right={
          <EditorPanel
            label="Hashes"
            hint={error ? "Error" : output ? "All algorithms" : "Waiting for input"}
            actions={
              <Button variant="ghost" size="sm" onClick={copyOutput} disabled={!output}>
                <Copy className="size-3.5" />
              </Button>
            }
          >
            <CodeEditor
              value={error ?? output}
              readOnly
              language="plaintext"
              wordWrap={prefs.wrapLines}
              minimap={false}
              onCursorChange={setOutputCursor}
            />
          </EditorPanel>
        }
      />
    </ToolLayout>
  );
}
