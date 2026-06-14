"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { GlobalDropOverlay } from "@/components/intelligence/global-drop-overlay";
import type { DetectionResult } from "@/lib/intelligence/input-detector";
import { detectInput } from "@/lib/intelligence/input-detector";
import {
  getAiToolSuggestion,
  type AiGuideResult,
} from "@/lib/intelligence/ai-guide";
import { detectFile, readFileAsText } from "@/lib/intelligence/file-detector";
import {
  looksLikeNaturalLanguage,
  resolveNaturalLanguage,
  type NlRoute,
} from "@/lib/intelligence/nl-router";
import { toolMap } from "@/features/tools/registry";
import { addRecent } from "@/lib/storage/tool-preferences";
import { setPendingSession } from "@/lib/storage/pending-input";
import { setPendingImageFile } from "@/lib/storage/pending-file";
import {
  getOpenAiApiKey,
  isAiGuidanceEnabled,
} from "@/lib/storage/openai-settings";

const AUTO_ROUTE_THRESHOLD = 0.9;

type SmartInputContextValue = {
  value: string;
  setValue: (value: string) => void;
  detection: DetectionResult | null;
  nlRoute: NlRoute | null;
  aiSuggestion: AiGuideResult | null;
  isAnalyzing: boolean;
  isDragging: boolean;
  routeToDetected: (auto?: boolean) => void;
  routeToSlug: (slug: string, input?: string) => void;
  analyzeWithAi: () => Promise<void>;
  handlePaste: (text: string, options?: { autoRoute?: boolean }) => void;
};

const SmartInputContext = createContext<SmartInputContextValue | null>(null);

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export function SmartInputProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [value, setValue] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState<AiGuideResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragLabel, setDragLabel] = useState("Drop to open tool");

  const detection = useMemo(() => {
    const trimmed = value.trim();
    if (!trimmed || looksLikeNaturalLanguage(trimmed)) return null;
    return detectInput(trimmed);
  }, [value]);

  const nlRoute = useMemo(() => {
    const trimmed = value.trim();
    if (!trimmed || !looksLikeNaturalLanguage(trimmed)) return null;
    return resolveNaturalLanguage(trimmed);
  }, [value]);

  const navigateToTool = useCallback(
    (slug: string, input: string, mode?: "encode" | "decode", auto = false) => {
      const tool = toolMap[slug];
      if (!tool || tool.status !== "available") return false;

      setPendingSession({ slug, input, mode, auto });
      addRecent(slug);
      setValue("");
      setAiSuggestion(null);
      router.push(`/tools/${slug}`);
      return true;
    },
    [router],
  );

  const routeToSlug = useCallback(
    (slug: string, input = "") => {
      navigateToTool(slug, input, undefined, false);
    },
    [navigateToTool],
  );

  const routeToDetected = useCallback(
    (auto = false) => {
      if (nlRoute) {
        navigateToTool(nlRoute.slug, value.trim(), undefined, auto);
        return;
      }
      if (!detection || !value.trim()) return;
      navigateToTool(detection.toolSlug, value.trim(), detection.mode, auto);
    },
    [detection, nlRoute, navigateToTool, value],
  );

  const analyzeWithAi = useCallback(async () => {
    const apiKey = getOpenAiApiKey();
    if (!apiKey || !value.trim() || !isAiGuidanceEnabled()) return;

    setIsAnalyzing(true);
    try {
      const suggestion = await getAiToolSuggestion(apiKey, value.trim());
      setAiSuggestion(suggestion);
      if (suggestion?.confidence === "high") {
        const tool = toolMap[suggestion.toolSlug];
        if (tool?.status === "available") {
          navigateToTool(suggestion.toolSlug, value.trim(), undefined, true);
        }
      }
    } catch (error) {
      console.error("AI guidance failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [navigateToTool, value]);

  const handlePaste = useCallback(
    (text: string, options?: { autoRoute?: boolean }) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      setValue(trimmed);
      setAiSuggestion(null);

      const nl = resolveNaturalLanguage(trimmed);
      if (nl && looksLikeNaturalLanguage(trimmed)) {
        const tool = toolMap[nl.slug];
        if (options?.autoRoute !== false && tool?.status === "available") {
          navigateToTool(nl.slug, "", undefined, true);
        }
        return;
      }

      const result = detectInput(trimmed);
      const shouldAutoRoute = options?.autoRoute !== false;

      if (shouldAutoRoute && result && result.confidence >= AUTO_ROUTE_THRESHOLD) {
        const tool = toolMap[result.toolSlug];
        if (tool?.status === "available") {
          navigateToTool(result.toolSlug, trimmed, result.mode, true);
          return;
        }
      }
    },
    [navigateToTool],
  );

  const handleFileDrop = useCallback(
    async (files: FileList | File[]) => {
      const file = Array.from(files)[0];
      if (!file) return;

      const route = detectFile(file);
      if (!route) return;

      setDragLabel(route.reason);
      const tool = toolMap[route.slug];

      if (tool?.status !== "available") {
        setValue(`Dropped ${file.name} → ${tool?.name ?? route.label} (coming soon)`);
        return;
      }

      if (file.type.startsWith("image/") && route.slug === "image-compressor") {
        setPendingImageFile(file);
        navigateToTool("image-compressor", "", undefined, true);
        return;
      }

      const text = await readFileAsText(file);
      navigateToTool(route.slug, text, undefined, true);
    },
    [navigateToTool],
  );

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      if (pathname !== "/") return;
      if (isEditableTarget(event.target)) return;
      const text = event.clipboardData?.getData("text");
      if (!text?.trim()) return;
      event.preventDefault();
      handlePaste(text, { autoRoute: true });
    };

    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handlePaste, pathname]);

  useEffect(() => {
    let dragDepth = 0;

    const onDragEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes("Files")) return;
      dragDepth++;
      setIsDragging(true);
    };

    const onDragLeave = () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) setIsDragging(false);
    };

    const onDragOver = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes("Files")) {
        e.preventDefault();
      }
    };

    const onDrop = (e: DragEvent) => {
      dragDepth = 0;
      setIsDragging(false);
      if (!e.dataTransfer?.files.length) return;
      e.preventDefault();
      void handleFileDrop(e.dataTransfer.files);
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("drop", onDrop);

    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("drop", onDrop);
    };
  }, [handleFileDrop]);

  const contextValue = useMemo(
    () => ({
      value,
      setValue,
      detection,
      nlRoute,
      aiSuggestion,
      isAnalyzing,
      isDragging,
      routeToDetected,
      routeToSlug,
      analyzeWithAi,
      handlePaste,
    }),
    [
      value,
      detection,
      nlRoute,
      aiSuggestion,
      isAnalyzing,
      isDragging,
      routeToDetected,
      routeToSlug,
      analyzeWithAi,
      handlePaste,
    ],
  );

  return (
    <SmartInputContext.Provider value={contextValue}>
      <GlobalDropOverlay active={isDragging} label={dragLabel} />
      {children}
    </SmartInputContext.Provider>
  );
}

export function useSmartInput() {
  const context = useContext(SmartInputContext);
  if (!context) {
    throw new Error("useSmartInput must be used within SmartInputProvider");
  }
  return context;
}
