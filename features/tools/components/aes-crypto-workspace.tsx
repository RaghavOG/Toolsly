"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Eraser, Lock, Play } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { decryptAes, encryptAes } from "@/features/tools/logic/aes-crypto";
import { toolCategoryMap } from "@/features/tools/registry";
import { CodeEditor } from "@/components/tool-shell/code-editor";
import { SplitView } from "@/components/tool-shell/split-view";
import { EditorPanel } from "@/components/tool-shell/editor-panel";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useEditorPreferences } from "@/lib/stores/editor-preferences";

export function AesCryptoWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const prefs = useEditorPreferences();
  const [input, setInput] = useState("");
  const [password, setPassword] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [live, setLive] = useState(false);

  usePersistedToolState({
    slug: tool.slug,
    input,
    secondaryInput: password,
    mode: mode === "encrypt" ? "encode" : "decode",
    generatedValue: "",
    setInput,
    setSecondaryInput: setPassword,
    setMode: (m) => setMode(m === "encode" ? "encrypt" : "decrypt"),
    setGeneratedValue: () => {},
    pendingInput: "",
    pendingMode: undefined,
  });

  const run = useCallback(async () => {
    if (!input.trim() || !password) {
      setOutput("");
      setError(!password ? "Password required." : undefined);
      return;
    }
    try {
      const result = mode === "encrypt" ? await encryptAes(input, password) : await decryptAes(input, password);
      setError(result.error);
      setOutput(result.error ? "" : result.output);
      if (result.error) toast.error(result.error);
    } catch {
      setError("Crypto operation failed.");
      setOutput("");
    }
  }, [input, password, mode]);

  useEffect(() => {
    if (live) void run();
  }, [input, password, mode, live, run]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Lock className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant={mode === "encrypt" ? "default" : "outline"} size="sm" onClick={() => setMode("encrypt")}>
                Encrypt
              </Button>
              <Button variant={mode === "decrypt" ? "default" : "outline"} size="sm" onClick={() => setMode("decrypt")}>
                Decrypt
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setInput(""); setOutput(""); setError(undefined); }}>
                <Eraser className="size-3.5" />
              </Button>
              <Button size="sm" onClick={() => void run()}>
                <Play className="size-3.5" />
                Run
              </Button>
            </>
          }
        />
      }
      actionBar={
        <div className="flex items-center gap-4 px-1 py-2">
          <Switch id="live-aes" checked={live} onCheckedChange={(v) => setLive(v === true)} />
          <Label htmlFor="live-aes" className="text-xs text-muted-foreground">
            Live
          </Label>
        </div>
      }
      statusBar={
        <StatusBar
          left={[{ label: "Mode", value: mode, tone: "muted" }]}
          right={[{ label: "Status", value: error ? "Error" : output ? "Done ✓" : "Waiting", tone: error ? "error" : output ? "success" : "muted" }]}
        />
      }
    >
      <SplitView
        left={
          <div className="flex h-full flex-col gap-4">
            <EditorPanel label={mode === "encrypt" ? "Plaintext" : "Ciphertext JSON"}>
              <CodeEditor value={input} onChange={setInput} language="plaintext" wordWrap={prefs.wrapLines} minimap={false} />
            </EditorPanel>
            <EditorPanel label="Password">
              <CodeEditor value={password} onChange={setPassword} language="plaintext" minimap={false} />
            </EditorPanel>
          </div>
        }
        right={
          <EditorPanel
            label="Output"
            actions={
              <Button variant="ghost" size="sm" onClick={() => { void navigator.clipboard.writeText(output); toast.success("Copied"); }} disabled={!output}>
                <Copy className="size-3.5" />
              </Button>
            }
          >
            <CodeEditor value={error ?? output} readOnly language="plaintext" wordWrap={prefs.wrapLines} minimap={false} />
          </EditorPanel>
        }
      />
    </ToolLayout>
  );
}
