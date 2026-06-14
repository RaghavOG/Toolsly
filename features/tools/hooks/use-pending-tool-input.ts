"use client";

import { useMemo, useState } from "react";
import { getAppliedInput, readPendingSession } from "@/lib/storage/pending-input";

export function usePendingToolInput(slug: string) {
  const session = useMemo(() => readPendingSession(slug), [slug]);
  const applied = useMemo(() => getAppliedInput(slug), [slug]);

  const [input, setInput] = useState(session?.input ?? applied ?? "");
  const [mode, setMode] = useState<"encode" | "decode" | undefined>(session?.mode);
  const [wasAutoRouted, setWasAutoRouted] = useState(Boolean(session?.auto));

  return { input, setInput, mode, setMode, wasAutoRouted };
}
