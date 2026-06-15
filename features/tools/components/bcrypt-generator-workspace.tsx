"use client";

import { useCallback, useState } from "react";
import { Copy, Eraser, KeyRound, Play } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { hashBcrypt, parseBcryptHash, verifyBcrypt } from "@/features/tools/logic/bcrypt";
import { toolCategoryMap } from "@/features/tools/registry";
import { CodeEditor } from "@/components/tool-shell/code-editor";
import { EditorPanel } from "@/components/tool-shell/editor-panel";
import { SplitView } from "@/components/tool-shell/split-view";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { ActionBar, type ActionBarItem } from "@/components/tool-shell/action-bar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEditorPreferences } from "@/lib/stores/editor-preferences";

type BcryptMode = "hash" | "verify" | "inspect";

export function BcryptGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const prefs = useEditorPreferences();
  const [mode, setMode] = useState<BcryptMode>("hash");
  const [password, setPassword] = useState("");
  const [hash, setHash] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [rounds, setRounds] = useState(10);

  const run = useCallback(async () => {
    setError(undefined);
    if (mode === "hash") {
      const result = await hashBcrypt(password, rounds);
      setError(result.error);
      setOutput(result.output);
      if (result.error) toast.error(result.error);
      return;
    }
    if (mode === "verify") {
      const result = await verifyBcrypt(password, hash);
      setError(result.error);
      setOutput(result.output);
      if (result.error) toast.error(result.error);
      return;
    }
    const result = parseBcryptHash(hash);
    setError(result.error);
    setOutput(result.output);
  }, [hash, mode, password, rounds]);

  const modes: ActionBarItem[] = [
    { id: "hash", label: "Hash", active: mode === "hash", onClick: () => setMode("hash") },
    { id: "verify", label: "Verify", active: mode === "verify", onClick: () => setMode("verify") },
    { id: "inspect", label: "Inspect", active: mode === "inspect", onClick: () => setMode("inspect") },
  ];

  const copyOutput = useCallback(() => {
    if (!output) return;
    void navigator.clipboard.writeText(output);
    toast.success("Copied");
  }, [output]);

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
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setPassword(""); setHash(""); setOutput(""); setError(undefined); }}>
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
        <ActionBar
          items={modes}
          trailing={
            mode === "hash" ? (
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <Button variant="outline" size="sm">Rounds: {rounds}</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {[8, 10, 12, 14].map((n) => (
                    <DropdownMenuItem key={n} onClick={() => setRounds(n)}>{n} rounds</DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null
          }
        />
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
            {mode !== "inspect" ? (
              <EditorPanel label="Password" hint="Plain text password">
                <CodeEditor value={password} onChange={setPassword} language="plaintext" minimap={false} wordWrap={prefs.wrapLines} />
              </EditorPanel>
            ) : null}
            {mode !== "hash" ? (
              <EditorPanel label="Bcrypt hash" hint="$2a$... or $2b$...">
                <CodeEditor value={hash} onChange={setHash} language="plaintext" minimap={false} wordWrap={prefs.wrapLines} />
              </EditorPanel>
            ) : null}
          </div>
        }
        right={
          <EditorPanel label="Output">
            <CodeEditor value={error ?? output} readOnly language="plaintext" minimap={false} wordWrap={prefs.wrapLines} />
          </EditorPanel>
        }
      />
    </ToolLayout>
  );
}
