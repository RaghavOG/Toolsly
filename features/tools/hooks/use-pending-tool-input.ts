"use client";

import { useEffect, useState } from "react";
import { consumePendingSession } from "@/lib/storage/pending-input";

export function usePendingToolInput(slug: string) {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode" | undefined>();
  const [wasAutoRouted, setWasAutoRouted] = useState(false);

  useEffect(() => {
    const session = consumePendingSession(slug);
    if (session) {
      setInput(session.input);
      setMode(session.mode);
      setWasAutoRouted(Boolean(session.auto));
    }
  }, [slug]);

  return { input, setInput, mode, setMode, wasAutoRouted };
}
