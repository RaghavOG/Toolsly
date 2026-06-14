"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

type CopyOutputBarProps = {
  output: string;
  onCopy: () => void;
  className?: string;
};

export function CopyOutputBar({ output, onCopy, className }: CopyOutputBarProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  const handleCopy = useCallback(() => {
    if (!output) return;
    onCopy();
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  }, [onCopy, output]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleCopy}
      disabled={!output}
      className={cn(copied && "text-success", className)}
    >
      {copied ? "Copied!" : "Copy"}
    </Button>
  );
}
