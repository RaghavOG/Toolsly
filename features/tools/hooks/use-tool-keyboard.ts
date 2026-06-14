"use client";

import { useEffect, useRef } from "react";

type UseToolKeyboardOptions = {
  onRun?: () => void;
  onCopyOutput?: () => void;
  enabled?: boolean;
};

export function useToolKeyboard({ onRun, onCopyOutput, enabled = true }: UseToolKeyboardOptions) {
  const onRunRef = useRef(onRun);
  const onCopyRef = useRef(onCopyOutput);

  useEffect(() => {
    onRunRef.current = onRun;
    onCopyRef.current = onCopyOutput;
  }, [onRun, onCopyOutput]);

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;

      if (event.key === "Enter" && onRunRef.current) {
        event.preventDefault();
        onRunRef.current();
      }

      if (event.key.toLowerCase() === "c" && event.shiftKey && onCopyRef.current) {
        event.preventDefault();
        onCopyRef.current();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled]);
}
