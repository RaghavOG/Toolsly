"use client";

import { Copy, Download, Eraser } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { useToolKeyboard } from "@/features/tools/hooks/use-tool-keyboard";
import { copyText, downloadText } from "@/lib/tool-output";
import { Button } from "@/components/ui/button";

type WorkspaceToolbarActionsProps = {
  tool: ToolDefinition;
  output: string;
  onClear?: () => void;
  downloadFilename?: string;
  copyLabel?: string;
  clearLabel?: string;
};

export function WorkspaceToolbarActions({
  tool,
  output,
  onClear,
  downloadFilename,
  copyLabel = "Copy",
  clearLabel = "Clear",
}: WorkspaceToolbarActionsProps) {
  const copy = () => copyText(output);
  const download = () => downloadText(output, downloadFilename ?? `${tool.slug}-output.txt`);

  useToolKeyboard({ onCopyOutput: output ? copy : undefined });

  return (
    <>
      <Button variant="outline" size="sm" onClick={copy} disabled={!output}>
        <Copy className="size-3.5" />
        {copyLabel}
      </Button>
      {tool.supportsDownload ? (
        <Button variant="outline" size="sm" onClick={download} disabled={!output}>
          <Download className="size-3.5" />
          Download
        </Button>
      ) : null}
      {onClear ? (
        <Button variant="outline" size="sm" onClick={onClear}>
          <Eraser className="size-3.5" />
          {clearLabel}
        </Button>
      ) : null}
    </>
  );
}
