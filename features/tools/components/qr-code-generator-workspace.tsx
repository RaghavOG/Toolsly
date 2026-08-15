"use client";

import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Download, Eraser, QrCode, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { toolCategoryMap } from "@/features/tools/registry";
import { CodeEditor } from "@/components/tool-shell/code-editor";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const SAMPLE = "https://toolsly-sage.vercel.app";

export function QrCodeGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState("");
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [size, setSize] = useState(256);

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
    pendingInput: "",
    pendingMode: undefined,
  });

  const generate = useCallback(async () => {
    if (!input.trim()) {
      setDataUrl(null);
      setError(undefined);
      return;
    }
    try {
      const url = await QRCode.toDataURL(input.trim(), {
        width: size,
        margin: 2,
        color: { dark: "#06b6d4", light: "#0a0f1a" },
      });
      setDataUrl(url);
      setError(undefined);
    } catch {
      setDataUrl(null);
      setError("Could not generate QR code for this input.");
    }
  }, [input, size]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void generate();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [generate]);

  const downloadQr = useCallback(() => {
    if (!dataUrl) return;
    const anchor = document.createElement("a");
    anchor.href = dataUrl;
    anchor.download = "toolsly-qrcode.png";
    anchor.click();
    toast.success("Download started");
  }, [dataUrl]);

  const copyInput = useCallback(() => {
    if (!input) return;
    void navigator.clipboard.writeText(input);
    toast.success("Copied text");
  }, [input]);

  const clearAll = useCallback(() => {
    setInput("");
    setDataUrl(null);
    setError(undefined);
  }, []);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<QrCode className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={copyInput} disabled={!input}>
                <Copy className="size-3.5" />
                Copy text
              </Button>
              <Button variant="outline" size="sm" onClick={clearAll}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button size="sm" onClick={() => void generate()} disabled={!input.trim()}>
                <RefreshCw className="size-3.5" />
                Generate
              </Button>
              <Button size="sm" onClick={downloadQr} disabled={!dataUrl}>
                <Download className="size-3.5" />
                Download PNG
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[
            { label: "Chars", value: String(input.length), tone: "muted" },
            { label: "Size", value: `${size}px`, tone: "muted" },
          ]}
          right={[
            {
              label: "Status",
              value: error ? "Error" : dataUrl ? "Ready ✓" : "Waiting",
              tone: error ? "error" : dataUrl ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex min-h-[360px] flex-col rounded-lg border border-border bg-card p-4">
          <div className="mb-3">
            <p className="text-sm font-medium text-foreground">Content</p>
            <p className="text-xs text-muted-foreground">URL, text, or any string</p>
          </div>
          <div className="mb-3 flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setInput(SAMPLE)}>
              Sample URL
            </Button>
            <Button variant="ghost" size="sm" onClick={clearAll}>
              Clear
            </Button>
          </div>
          <CodeEditor value={input} onChange={setInput} language="plaintext" minimap={false} wordWrap />
        </div>

        <div className="flex min-h-[360px] flex-col rounded-lg border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">QR Code</p>
              <p className="text-xs text-muted-foreground">Generated locally in your browser</p>
            </div>
          </div>
          <div className="mb-4 space-y-2">
            <Label htmlFor="qr-size" className="text-sm">
              Size: {size}px
            </Label>
            <input
              id="qr-size"
              type="range"
              min={128}
              max={512}
              step={32}
              value={size}
              onChange={(event) => setSize(Number(event.target.value))}
              className="w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div
            className={cn(
              "flex flex-1 items-center justify-center rounded-md bg-muted/30 p-6",
              error && "ring-1 ring-destructive/40",
            )}
          >
            {dataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={dataUrl} alt="Generated QR code" className="max-h-[320px] max-w-full rounded-md" />
            ) : (
              <p className="text-sm text-muted-foreground">{error ?? "Enter content to generate QR code"}</p>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
