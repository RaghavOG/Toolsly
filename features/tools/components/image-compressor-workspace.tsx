"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Eraser, ImageIcon, Upload } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { toolCategoryMap } from "@/features/tools/registry";
import {
  compressImageFile,
  compressionSummary,
  formatBytes,
  type ImageCompressResult,
} from "@/features/tools/logic/image-compress";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { consumePendingImageFile } from "@/lib/storage/pending-file";

export function ImageCompressorWorkspace({ tool }: { tool: ToolDefinition }) {
  const preset =
    tool.slug === "image-resizer" ? "resize" : tool.slug === "image-format-converter" ? "convert" : "compress";
  const category = toolCategoryMap[tool.category];
  const inputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(false);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<ImageCompressResult | null>(null);
  const [quality, setQuality] = useState(preset === "convert" ? 100 : preset === "resize" ? 92 : 82);
  const [maxWidth, setMaxWidth] = useState(preset === "resize" ? 800 : 1920);
  const [outputFormat, setOutputFormat] = useState<"image/jpeg" | "image/webp" | "image/png">(
    preset === "convert" ? "image/webp" : "image/jpeg",
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const resetPreview = useCallback((nextFile: File | null) => {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextFile ? URL.createObjectURL(nextFile) : null;
    });
  }, []);

  const processFile = useCallback(
    async (nextFile: File) => {
      setIsProcessing(true);
      setError(undefined);
      try {
        const compressed = await compressImageFile(nextFile, {
          quality: quality / 100,
          maxWidth,
          mimeType: outputFormat === "image/png" && nextFile.type === "image/png" ? "image/png" : outputFormat,
        });
        setResult(compressed);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Compression failed.";
        setError(message);
        setResult(null);
        toast.error(message);
      } finally {
        setIsProcessing(false);
      }
    },
    [maxWidth, quality, outputFormat],
  );

  const handleFile = useCallback(
    (nextFile: File | null) => {
      if (!nextFile) return;
      if (!nextFile.type.startsWith("image/")) {
        toast.error("Please choose an image file.");
        return;
      }
      setFile(nextFile);
      resetPreview(nextFile);
      setResult(null);
    },
    [resetPreview],
  );

  const downloadCompressed = useCallback(() => {
    if (!result || !file) return;
    const ext = result.mimeType === "image/png" ? "png" : result.mimeType === "image/webp" ? "webp" : "jpg";
    const url = URL.createObjectURL(result.blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${file.name.replace(/\.[^.]+$/, "")}-compressed.${ext}`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Download started");
  }, [file, result]);

  const clearAll = useCallback(() => {
    setFile(null);
    resetPreview(null);
    setResult(null);
    setError(undefined);
    if (inputRef.current) inputRef.current.value = "";
  }, [resetPreview]);

  useEffect(() => {
    if (!file) return;
    const timer = window.setTimeout(() => {
      void processFile(file);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [file, quality, maxWidth, outputFormat, processFile]);

  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;
    const pending = consumePendingImageFile();
    if (pending) handleFile(pending);
  }, [handleFile]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<ImageIcon className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={isProcessing}>
                <Upload className="size-3.5" />
                Upload
              </Button>
              <Button variant="outline" size="sm" onClick={clearAll} disabled={!file}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button size="sm" onClick={downloadCompressed} disabled={!result}>
                <Download className="size-3.5" />
                Download
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[
            { label: "File", value: file?.name ?? "None", tone: "muted" },
            { label: "Quality", value: `${quality}%`, tone: "muted" },
          ]}
          right={[
            {
              label: "Status",
              value: error ? "Error" : isProcessing ? "Processing…" : result ? "Ready ✓" : "Waiting",
              tone: error ? "error" : result ? "success" : "muted",
            },
            ...(result
              ? [
                  {
                    label: "Saved",
                    value: formatBytes(Math.max(result.originalSize - result.compressedSize, 0)),
                    tone: "success" as const,
                  },
                ]
              : []),
          ]}
        />
      }
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <div
          className={cn(
            "flex min-h-[360px] flex-col rounded-lg border border-border bg-card p-4",
            !file && "border-dashed",
          )}
          onDragOver={(event) => {
            event.preventDefault();
          }}
          onDrop={(event) => {
            event.preventDefault();
            handleFile(event.dataTransfer.files?.[0] ?? null);
          }}
        >
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Original</p>
              <p className="text-xs text-muted-foreground">Drop an image or click Upload</p>
            </div>
            {file ? <span className="text-xs text-muted-foreground">{formatBytes(file.size)}</span> : null}
          </div>
          <div className="flex flex-1 items-center justify-center overflow-hidden rounded-md bg-muted/30">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="Original preview" className="max-h-[420px] max-w-full object-contain" />
            ) : (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-lg px-4 py-8 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Drop image here
              </button>
            )}
          </div>
        </div>

        <div className="flex min-h-[360px] flex-col rounded-lg border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Compressed</p>
              <p className="text-xs text-muted-foreground">Processed locally in your browser</p>
            </div>
            {result ? <span className="text-xs text-muted-foreground">{formatBytes(result.compressedSize)}</span> : null}
          </div>
          <div className="flex flex-1 items-center justify-center overflow-hidden rounded-md bg-muted/30">
            {result ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={result.dataUrl} alt="Compressed preview" className="max-h-[420px] max-w-full object-contain" />
            ) : (
              <p className="text-sm text-muted-foreground">{isProcessing ? "Compressing…" : "Waiting for image"}</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="quality" className="text-sm">
            Quality: {quality}%
          </Label>
          <input
            id="quality"
            type="range"
            min={10}
            max={100}
            value={quality}
            onChange={(event) => setQuality(Number(event.target.value))}
            className="w-full accent-[var(--accent-primary)]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="max-width" className="text-sm">
            Max width: {maxWidth}px
          </Label>
          <input
            id="max-width"
            type="range"
            min={480}
            max={3840}
            step={120}
            value={maxWidth}
            onChange={(event) => setMaxWidth(Number(event.target.value))}
            className="w-full accent-[var(--accent-primary)]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="format" className="text-sm">
            Output format
          </Label>
          <select
            id="format"
            value={outputFormat}
            onChange={(event) => setOutputFormat(event.target.value as typeof outputFormat)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="image/jpeg">JPEG</option>
            <option value="image/webp">WebP</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>

      {result ? (
        <pre className="mt-4 rounded-lg border border-border bg-muted/30 p-4 font-mono text-xs text-muted-foreground whitespace-pre-wrap">
          {compressionSummary(result)}
        </pre>
      ) : null}
    </ToolLayout>
  );
}
