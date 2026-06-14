"use client";

import { useEffect, useRef } from "react";
import type { PersistedToolState } from "@/lib/storage/tool-ux";
import { getToolState, setToolState } from "@/lib/storage/tool-ux";
import { clearPendingSession, markInputApplied } from "@/lib/storage/pending-input";

type UsePersistedToolStateOptions = {
  slug: string;
  input: string;
  secondaryInput: string;
  mode: "encode" | "decode";
  generatedValue: string;
  setInput: (v: string) => void;
  setSecondaryInput: (v: string) => void;
  setMode: (v: "encode" | "decode") => void;
  setGeneratedValue: (v: string) => void;
  pendingInput?: string;
  pendingMode?: "encode" | "decode";
};

export function usePersistedToolState({
  slug,
  input,
  secondaryInput,
  mode,
  generatedValue,
  setInput,
  setSecondaryInput,
  setMode,
  setGeneratedValue,
  pendingInput,
  pendingMode,
}: UsePersistedToolStateOptions) {
  const hydrated = useRef(false);

  useEffect(() => {
    if (pendingInput) {
      setInput(pendingInput);
      if (pendingMode) setMode(pendingMode);
      markInputApplied(slug, pendingInput);
      clearPendingSession();
      hydrated.current = true;
      return;
    }

    if (hydrated.current) return;
    hydrated.current = true;

    const saved = getToolState(slug);
    if (!saved) return;
    if (saved.input) setInput(saved.input);
    if (saved.secondaryInput) setSecondaryInput(saved.secondaryInput);
    if (saved.mode) setMode(saved.mode);
    if (saved.generatedValue) setGeneratedValue(saved.generatedValue);
  }, [slug, pendingInput, pendingMode, setInput, setSecondaryInput, setMode, setGeneratedValue]);

  useEffect(() => {
    if (!hydrated.current) return;

    const state: PersistedToolState = { input, secondaryInput, mode, generatedValue };
    const timer = window.setTimeout(() => setToolState(slug, state), 400);
    return () => window.clearTimeout(timer);
  }, [slug, input, secondaryInput, mode, generatedValue]);
}
