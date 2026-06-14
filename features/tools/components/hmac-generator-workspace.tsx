"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Eraser, KeyRound, Play } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { usePendingToolInput } from "@/features/tools/hooks/use-pending-tool-input";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import { computeHmacAll, formatHmacOutput } from "@/features/tools/logic/hmac";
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

const SAMPLE_MESSAGE = "Hello, Toolsly!";
const SAMPLE_SECRET = "my-secret-key";

export function HmacGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const { input: pendingInput, mode: pendingMode } = usePendingToolInput(tool.slug);
  const prefs = useEditorPreferences();

  const [message, setMessage] = useState("");
  const [secret, setSecret] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [liveHash, setLiveHash] = useState(true);
  const [inputCursor, setInputCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [outputCursor, setOutputCursor] = useState<CursorPosition>({ line: 1, column: 1 });

  usePersistedToolState({
    slug: tool.slug,
    input: message,
    secondaryInput: secret,
    mode: "encode",
    generatedValue: "",
    setInput: setMessage,
    setSecondaryInput: setSecret,
    setMode: () => {},
    setGeneratedValue: () => {},
    pendingInput,
    pendingMode,
  });

  const runHmac = useCallback(async () => {
    if (!message.trim() || !secret) {
      setOutput("");
      setError(message.trim() && !secret ? "Secret key is required." : undefined);
      return;
    }

    const started = performance.now();
    try {
      const hmacs = await computeHmacAll(message, secret);
      setDurationMs(performance.now() - started);
      setError(undefined);
      setOutput(formatHmacOutput(hmacs));
    } catch (err) {
      setDurationMs(performance.now() - started);
      const msg = err instanceof Error ? err.message : "HMAC failed.";
      setError(msg);
      setOutput("");
      toast.error(msg);
    }
  }, [message, secret]);

  useEffect(() => {
    if (!liveHash) return;
    void runHmac();
  }, [message, secret, liveHash, runHmac]);

  const copyOutput = useCallback(() => {
    if (!output) return;
    void navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  }, [output]);

  const clearAll = useCallback(() => {
    setMessage("");
    setSecret("");
    setOutput("");
    setError(undefined);
  }, []);

  useToolKeyboard({ onRun: () => void runHmac(), onCopyOutput: copyOutput });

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
              <Button variant="outline" size="sm" onClick={copyOutput} disabled={!output}>
                <Copy className="size-3.5" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={clearAll}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button size="sm" onClick={() => void runHmac()}>
                <Play className="size-3.5" />
                Compute
              </Button>
            </>
          }
        />
      }
      actionBar={
        <div className="flex items-center gap-4 px-1 py-2">
          <div className="flex items-center gap-2">
            <Switch id="live-hmac" checked={liveHash} onCheckedChange={(v) => setLiveHash(v === true)} />
            <Label htmlFor="live-hmac" className="text-xs font-normal text-muted-foreground">
              Live compute
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="wrap-hmac"
              checked={prefs.wrapLines}
              onCheckedChange={(v) => prefs.setWrapLines(v === true)}
            />
            <Label htmlFor="wrap-hmac" className="text-xs font-normal text-muted-foreground">
              Wrap lines
            </Label>
          </div>
        </div>
      }
      statusBar={
        <StatusBar
          left={[
            { label: "Message", value: `Ln ${inputCursor.line}, Col ${inputCursor.column}` },
            { label: "Secret", value: secret ? "set" : "missing", tone: secret ? "muted" : "error" },
          ]}
          right={[
            { label: "Output", value: `Ln ${outputCursor.line}, Col ${outputCursor.column}` },
            {
              label: "Status",
              value: error ? "Error" : output ? "Computed ✓" : "Waiting",
              tone: error ? "error" : output ? "success" : "muted",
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
          <div className="flex h-full flex-col gap-4">
            <EditorPanel
              label="Message"
              hint="Text to authenticate"
              actions={
                <>
                  <Button variant="ghost" size="sm" onClick={clearAll}>
                    Clear
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setMessage(SAMPLE_MESSAGE);
                      setSecret(SAMPLE_SECRET);
                    }}
                  >
                    Sample
                  </Button>
                </>
              }
            >
              <CodeEditor
                value={message}
                onChange={setMessage}
                language="plaintext"
                wordWrap={prefs.wrapLines}
                minimap={false}
                onCursorChange={setInputCursor}
              />
            </EditorPanel>
            <EditorPanel label="Secret key" hint="HMAC signing key">
              <CodeEditor
                value={secret}
                onChange={setSecret}
                language="plaintext"
                wordWrap={prefs.wrapLines}
                minimap={false}
              />
            </EditorPanel>
          </div>
        }
        right={
          <EditorPanel
            label="HMAC"
            hint={error ? "Error" : output ? "SHA-256 & SHA-512" : "Waiting for input"}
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
