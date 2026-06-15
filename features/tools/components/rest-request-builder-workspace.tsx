"use client";

import { useCallback, useState } from "react";
import { Copy, Play, Send } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { buildRestRequest, buildWebhookCurl } from "@/features/tools/logic/rest-request";
import { toolCategoryMap } from "@/features/tools/registry";
import { CodeEditor } from "@/components/tool-shell/code-editor";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"];

type Props = { tool: ToolDefinition; mode?: "rest" | "webhook" };

export function RestRequestBuilderWorkspace({ tool, mode = "rest" }: Props) {
  const category = toolCategoryMap[tool.category];
  const isWebhook = mode === "webhook";
  const [method, setMethod] = useState(isWebhook ? "POST" : "GET");
  const [url, setUrl] = useState(isWebhook ? "https://api.example.com/webhooks/receive" : "https://api.example.com/users");
  const [headers, setHeaders] = useState(
    isWebhook ? "Content-Type: application/json\nX-Webhook-Event: order.created" : "Content-Type: application/json",
  );
  const [body, setBody] = useState(isWebhook ? '{\n  "event": "order.created",\n  "id": "ord_123"\n}' : "");
  const [secret, setSecret] = useState("");
  const [output, setOutput] = useState("");

  const generate = useCallback(() => {
    const result = isWebhook
      ? buildWebhookCurl({ method, url, headers, body, secret })
      : buildRestRequest({ method, url, headers, body });
    if (result.error) {
      toast.error(result.error);
      setOutput("");
      return;
    }
    setOutput(result.output);
  }, [body, headers, isWebhook, method, secret, url]);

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
          icon={<Send className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={copyOutput} disabled={!output}>
                <Copy className="size-3.5" />
              </Button>
              <Button size="sm" onClick={generate}>
                <Play className="size-3.5" />
                Generate
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Method", value: method, tone: "muted" }]}
          right={[{ label: "Status", value: output ? "Generated ✓" : "Waiting", tone: output ? "success" : "muted" }]}
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4 rounded-lg border border-border bg-card p-4">
          <div className="flex flex-wrap gap-2">
            {METHODS.map((m) => (
              <Button key={m} size="sm" variant={method === m ? "default" : "outline"} onClick={() => setMethod(m)}>
                {m}
              </Button>
            ))}
          </div>
          <div className="space-y-2">
            <Label htmlFor="url">URL</Label>
            <Input id="url" value={url} onChange={(e) => setUrl(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Headers (one per line)</Label>
            <CodeEditor value={headers} onChange={setHeaders} language="plaintext" minimap={false} wordWrap />
          </div>
          {isWebhook ? (
            <div className="space-y-2">
              <Label htmlFor="secret">Webhook secret (optional)</Label>
              <Input id="secret" type="password" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="For HMAC signature hint" />
            </div>
          ) : null}
          {!["GET", "HEAD"].includes(method) ? (
            <div className="space-y-2">
              <Label>Body</Label>
              <CodeEditor value={body} onChange={setBody} language="json" minimap={false} wordWrap />
            </div>
          ) : null}
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="mb-2 text-sm font-medium">Generated request</p>
          <CodeEditor value={output || "Click Generate for fetch, cURL, and raw HTTP"} readOnly language="plaintext" minimap={false} wordWrap />
        </div>
      </div>
    </ToolLayout>
  );
}
