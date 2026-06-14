"use client";

import { useCallback, useState, type ReactNode } from "react";
import { Copy, Eraser, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { useAutoCopy } from "@/features/tools/hooks/use-auto-copy";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import { CodeEditor, type CursorPosition } from "@/components/tool-shell/code-editor";
import { EditorPanel } from "@/components/tool-shell/editor-panel";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { ActionBar } from "@/components/tool-shell/action-bar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { setAutoCopy } from "@/lib/storage/tool-ux";
import { useEditorPreferences } from "@/lib/stores/editor-preferences";

type GeneratorToolWorkspaceProps = {
  tool: ToolDefinition;
  icon: ReactNode;
  breadcrumb: { label: string; href?: string }[];
  generate: () => string;
  outputLanguage?: string;
  actionTrailing?: ReactNode;
  primaryActionLabel?: string;
};

export function GeneratorToolWorkspace({
  tool,
  icon,
  breadcrumb,
  generate,
  outputLanguage = "plaintext",
  actionTrailing,
  primaryActionLabel = "Generate",
}: GeneratorToolWorkspaceProps) {
  const autoCopy = useAutoCopy();
  const prefs = useEditorPreferences();
  const [output, setOutput] = useState("");
  const [cursor, setCursor] = useState<CursorPosition>({ line: 1, column: 1 });

  usePersistedToolState({
    slug: tool.slug,
    input: "",
    secondaryInput: "",
    mode: "encode",
    generatedValue: output,
    setInput: () => {},
    setSecondaryInput: () => {},
    setMode: () => {},
    setGeneratedValue: setOutput,
    pendingInput: "",
    pendingMode: undefined,
  });

  const runGenerate = useCallback(() => {
    const value = generate();
    setOutput(value);
    if (autoCopy) {
      void navigator.clipboard.writeText(value);
      toast.success("Generated and copied");
    } else {
      toast.success("Generated");
    }
  }, [autoCopy, generate]);

  const copyOutput = useCallback(() => {
    if (!output) return;
    void navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  }, [output]);

  const clearOutput = useCallback(() => setOutput(""), []);

  useToolKeyboard({ onRun: runGenerate, onCopyOutput: copyOutput });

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
              <Button variant="outline" size="sm" onClick={copyOutput} disabled={!output}>
                <Copy className="size-3.5" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={clearOutput}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button size="sm" onClick={runGenerate}>
                <RefreshCw className="size-3.5" />
                {primaryActionLabel}
              </Button>
            </>
          }
        />
      }
      actionBar={
        <ActionBar
          items={[
            {
              id: "generate",
              label: primaryActionLabel,
              active: true,
              onClick: runGenerate,
            },
          ]}
          trailing={
            <>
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
              <div className="flex items-center gap-2">
                <Switch
                  id={`wrap-${tool.slug}`}
                  checked={prefs.wrapLines}
                  onCheckedChange={(v) => prefs.setWrapLines(v === true)}
                />
                <Label htmlFor={`wrap-${tool.slug}`} className="text-xs font-normal text-muted-foreground">
                  Wrap lines
                </Label>
              </div>
              {actionTrailing}
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Output", value: `Ln ${cursor.line}, Col ${cursor.column}` }]}
          right={[
            {
              label: "Status",
              value: output ? "Generated ✓" : "Click generate",
              tone: output ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="mx-auto w-full max-w-3xl">
        <EditorPanel label="Output" hint={output ? "Generated value" : "Press generate to create"}>
          <CodeEditor
            value={output}
            readOnly
            language={outputLanguage}
            wordWrap={prefs.wrapLines}
            onCursorChange={setCursor}
          />
        </EditorPanel>
      </div>
    </ToolLayout>
  );
}
