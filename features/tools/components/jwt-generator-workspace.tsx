"use client";

import { useCallback, useState } from "react";
import { Copy, Eraser, KeyRound, Play } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { generateJwt } from "@/features/tools/logic/aes-crypto";
import { toolCategoryMap } from "@/features/tools/registry";
import { CodeEditor } from "@/components/tool-shell/code-editor";
import { EditorPanel } from "@/components/tool-shell/editor-panel";
import { SplitView } from "@/components/tool-shell/split-view";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";

const SAMPLE_HEADER = '{\n  "alg": "HS256",\n  "typ": "JWT"\n}';
const SAMPLE_PAYLOAD = '{\n  "sub": "1234567890",\n  "name": "Toolsly User",\n  "iat": 1516239022\n}';

export function JwtGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [header, setHeader] = useState(SAMPLE_HEADER);
  const [payload, setPayload] = useState(SAMPLE_PAYLOAD);
  const [secret, setSecret] = useState("your-256-bit-secret");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | undefined>();

  const sign = useCallback(async () => {
    try {
      const headerObj = JSON.parse(header) as Record<string, unknown>;
      const payloadObj = JSON.parse(payload) as Record<string, unknown>;
      const result = await generateJwt(headerObj, payloadObj, secret);
      setError(result.error);
      setOutput(result.error ? "" : result.output);
      if (result.error) toast.error(result.error);
    } catch {
      setError("Invalid JSON in header or payload.");
      setOutput("");
    }
  }, [header, payload, secret]);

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
              <Button variant="outline" size="sm" onClick={() => { void navigator.clipboard.writeText(output); toast.success("Copied"); }} disabled={!output}>
                <Copy className="size-3.5" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setOutput(""); setError(undefined); }}>
                <Eraser className="size-3.5" />
              </Button>
              <Button size="sm" onClick={() => void sign()}>
                <Play className="size-3.5" />
                Sign JWT
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Algorithm", value: "HS256", tone: "muted" }]}
          right={[{ label: "Status", value: error ? "Error" : output ? "Signed ✓" : "Waiting", tone: error ? "error" : output ? "success" : "muted" }]}
        />
      }
    >
      <SplitView
        left={
          <div className="flex h-full flex-col gap-4">
            <EditorPanel label="Header (JSON)">
              <CodeEditor value={header} onChange={setHeader} language="json" minimap={false} />
            </EditorPanel>
            <EditorPanel label="Payload (JSON)">
              <CodeEditor value={payload} onChange={setPayload} language="json" minimap={false} />
            </EditorPanel>
            <EditorPanel label="Secret (HS256)">
              <CodeEditor value={secret} onChange={setSecret} language="plaintext" minimap={false} />
            </EditorPanel>
          </div>
        }
        right={
          <EditorPanel label="JWT">
            <CodeEditor value={error ?? output} readOnly language="plaintext" minimap={false} wordWrap />
          </EditorPanel>
        }
      />
    </ToolLayout>
  );
}
