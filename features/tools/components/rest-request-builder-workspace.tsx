"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
import { cn } from "@/lib/utils";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"] as const;
type EditorTab = "headers" | "body" | "params";

type Props = { tool: ToolDefinition; mode?: "rest" | "webhook" };

export function RestRequestBuilderWorkspace({ tool, mode = "rest" }: Props) {
  const category = toolCategoryMap[tool.category];
  const isWebhook = mode === "webhook";
  const [method, setMethod] = useState(isWebhook ? "POST" : "GET");
  const [url, setUrl] = useState(
    isWebhook ? "https://api.example.com/webhooks/receive" : "https://api.example.com/users",
  );
  const [headers, setHeaders] = useState(
    isWebhook
      ? "Content-Type: application/json\nX-Webhook-Event: order.created"
      : "Content-Type: application/json",
  );
  const [body, setBody] = useState(
    isWebhook ? '{\n  "event": "order.created",\n  "id": "ord_123"\n}' : '{\n  "name": "Ada"\n}',
  );
  const [params, setParams] = useState("limit=10\npage=1");
  const [secret, setSecret] = useState("");
  const [output, setOutput] = useState("");
  const [tab, setTab] = useState<EditorTab>("headers");

  const bodyAllowed = !["GET", "HEAD"].includes(method);

  useEffect(() => {
    if (!bodyAllowed && tab === "body") setTab("headers");
  }, [bodyAllowed, tab]);

  const requestUrl = useMemo(() => {
    const query = params
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .join("&");
    if (!query) return url;
    return url.includes("?") ? `${url}&${query}` : `${url}?${query}`;
  }, [params, url]);

  const generate = useCallback(() => {
    const result = isWebhook
      ? buildWebhookCurl({ method, url: requestUrl, headers, body, secret })
      : buildRestRequest({ method, url: requestUrl, headers, body: bodyAllowed ? body : "" });
    if (result.error) {
      toast.error(result.error);
      setOutput("");
      return;
    }
    setOutput(result.output);
  }, [body, bodyAllowed, headers, isWebhook, method, requestUrl, secret]);

  const copyOutput = useCallback(() => {
    if (!output) return;
    void navigator.clipboard.writeText(output);
    toast.success("Copied");
  }, [output]);

  const tabs: { id: EditorTab; label: string; hidden?: boolean }[] = [
    { id: "headers", label: "Headers" },
    { id: "params", label: "Query" },
    { id: "body", label: "Body", hidden: !bodyAllowed },
  ];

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
          right={[
            {
              label: "Status",
              value: output ? "Generated ✓" : "Waiting",
              tone: output ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3 rounded-lg border border-border bg-card p-4">
          <div className="flex flex-wrap gap-2">
            {METHODS.map((m) => (
              <Button
                key={m}
                size="sm"
                variant={method === m ? "default" : "outline"}
                onClick={() => setMethod(m)}
              >
                {m}
              </Button>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="min-w-0 font-mono text-sm"
            />
          </div>

          {isWebhook ? (
            <div className="space-y-2">
              <Label htmlFor="secret">Webhook secret (optional)</Label>
              <Input
                id="secret"
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="For HMAC signature hint"
              />
            </div>
          ) : null}

          <div className="flex gap-1 border-b border-border pb-px">
            {tabs
              .filter((t) => !t.hidden)
              .map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "rounded-t-md px-3 py-1.5 text-sm font-medium transition-colors",
                    tab === t.id
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t.label}
                </button>
              ))}
          </div>

          {tab === "headers" ? (
            <div className="space-y-2">
              <Label>Headers (one per line: Name: value)</Label>
              <CodeEditor
                value={headers}
                onChange={setHeaders}
                language="plaintext"
                minimap={false}
                wordWrap
                height={220}
              />
            </div>
          ) : null}

          {tab === "params" ? (
            <div className="space-y-2">
              <Label>Query params (one per line: key=value)</Label>
              <CodeEditor
                value={params}
                onChange={setParams}
                language="plaintext"
                minimap={false}
                wordWrap
                height={220}
              />
            </div>
          ) : null}

          {tab === "body" && bodyAllowed ? (
            <div className="space-y-2">
              <Label>Request body</Label>
              <CodeEditor
                value={body}
                onChange={setBody}
                language="json"
                minimap={false}
                wordWrap
                height={220}
              />
            </div>
          ) : null}

          {!bodyAllowed ? (
            <p className="text-xs text-muted-foreground">
              Body is disabled for {method}. Switch to POST/PUT/PATCH/DELETE to edit a body.
            </p>
          ) : null}
        </div>

        <div className="min-w-0 rounded-lg border border-border bg-card p-4">
          <p className="mb-2 text-sm font-medium">Generated request</p>
          <CodeEditor
            value={output || "Click Generate for fetch, cURL, and raw HTTP"}
            readOnly
            language="plaintext"
            minimap={false}
            wordWrap
            height={420}
          />
        </div>
      </div>
    </ToolLayout>
  );
}
