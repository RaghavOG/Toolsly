"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Eraser, FileCode2 } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { usePersistedToolState } from "@/features/tools/hooks/use-persisted-tool-state";
import { markdownToHtml } from "@/features/tools/logic/markdown";
import { toolCategoryMap } from "@/features/tools/registry";
import { CodeEditor } from "@/components/tool-shell/code-editor";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";

const SAMPLE = `# Hello Toolsly

Write **markdown** on the left and preview on the right.

## Features

- Local-first
- Private
- Fast

### Code

\`\`\`js
console.log("preview");
\`\`\`

> Tip: everything stays in your browser.

[Open tools](/tools)
`;

export function MarkdownPreviewWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [input, setInput] = useState(SAMPLE);
  const [html, setHtml] = useState("");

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

  useEffect(() => {
    setHtml(markdownToHtml(input));
  }, [input]);

  const copyHtml = useCallback(() => {
    if (!html) return;
    void navigator.clipboard.writeText(html);
    toast.success("Copied HTML");
  }, [html]);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<FileCode2 className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setInput(SAMPLE)}>
                Sample
              </Button>
              <Button variant="outline" size="sm" onClick={() => setInput("")}>
                <Eraser className="size-3.5" />
                Clear
              </Button>
              <Button size="sm" onClick={copyHtml} disabled={!html}>
                <Copy className="size-3.5" />
                Copy HTML
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Lines", value: String(input.split(/\r?\n/).length), tone: "muted" }]}
          right={[
            {
              label: "Status",
              value: input ? "Preview ready ✓" : "Waiting",
              tone: input ? "success" : "muted",
            },
          ]}
        />
      }
    >
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-lg border border-border bg-card p-4">
          <p className="mb-2 text-sm font-medium">Markdown</p>
          <CodeEditor
            value={input}
            onChange={setInput}
            language="markdown"
            minimap={false}
            wordWrap
            height={480}
          />
        </div>
        <div className="flex min-h-[480px] min-w-0 flex-col rounded-lg border border-border bg-card p-4">
          <p className="mb-2 text-sm font-medium">Preview</p>
          <div
            className="markdown-preview min-w-0 flex-1 overflow-auto rounded-md bg-muted/20 p-4"
            dangerouslySetInnerHTML={{
              __html: html || "<p class='md-muted'>Preview appears here</p>",
            }}
          />
        </div>
      </div>
    </ToolLayout>
  );
}
