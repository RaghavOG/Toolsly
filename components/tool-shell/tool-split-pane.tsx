import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ToolSplitPaneProps = {
  input: ReactNode;
  output: ReactNode;
  className?: string;
};

export function ToolSplitPane({ input, output, className }: ToolSplitPaneProps) {
  return (
    <div
      className={cn(
        "grid gap-4 lg:grid-cols-2 lg:items-stretch lg:gap-6",
        className,
      )}
    >
      <div className="flex min-h-0 flex-col gap-4">{input}</div>
      <div className="flex min-h-0 flex-col gap-4">{output}</div>
    </div>
  );
}
