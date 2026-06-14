"use client";

import { useSmartInput } from "@/components/intelligence/smart-input-provider";
import { Button } from "@/components/ui/button";
import { toolMap } from "@/features/tools/registry";
import { hasOpenAiConfigured } from "@/lib/storage/openai-settings";
import { cn } from "@/lib/utils";

type SmartInputProps = {
  className?: string;
  variant?: "hero" | "compact";
};

export function SmartInput({ className, variant = "hero" }: SmartInputProps) {
  const {
    value,
    setValue,
    detection,
    nlRoute,
    aiSuggestion,
    isAnalyzing,
    routeToDetected,
    routeToSlug,
    analyzeWithAi,
    handlePaste,
  } = useSmartInput();

  const activeRoute =
    nlRoute ??
    (detection
      ? {
          slug: detection.toolSlug,
          label: detection.label,
          confidence: detection.confidence,
          reason: detection.reason,
        }
      : null);
  const targetTool = activeRoute ? toolMap[activeRoute.slug] : null;
  const isAvailable = targetTool?.status === "available";
  const confidencePercent = activeRoute ? Math.round(activeRoute.confidence * 100) : 0;
  const isNl = Boolean(nlRoute);

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-colors",
          "focus-within:border-foreground/20 focus-within:ring-1 focus-within:ring-foreground/10",
          variant === "hero" ? "p-0" : "p-0",
        )}
      >
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && activeRoute) {
              event.preventDefault();
              routeToDetected(false);
            }
          }}
          onPaste={(event) => {
            const text = event.clipboardData.getData("text");
            if (text.trim()) {
              event.preventDefault();
              handlePaste(text, { autoRoute: true });
            }
          }}
          placeholder="Paste or type here…"
          className={cn(
            "w-full resize-none bg-transparent text-foreground outline-none placeholder:text-muted-foreground",
            variant === "hero" ? "min-h-[108px] px-4 py-4 text-sm" : "min-h-[72px] px-3 py-3 text-sm",
            isNl ? "font-sans" : "font-mono",
          )}
        />

        {isAnalyzing ? (
          <div className="absolute right-3 top-3 text-xs text-muted-foreground">Analyzing…</div>
        ) : null}
      </div>

      {activeRoute && value.trim() ? (
        <div className="mt-3 flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-foreground">
              <span className="text-muted-foreground">{isNl ? "Intent" : "Detected"} · </span>
              {activeRoute.label}
              <span className="ml-2 font-mono text-xs text-muted-foreground">{confidencePercent}%</span>
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{activeRoute.reason}</p>
            {aiSuggestion ? (
              <p className="mt-1 text-xs text-muted-foreground">
                AI suggests {aiSuggestion.toolName}
              </p>
            ) : null}
            {!isAvailable && targetTool ? (
              <p className="mt-1 text-xs text-muted-foreground">Coming soon</p>
            ) : null}
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {hasOpenAiConfigured() && !isNl && detection && detection.confidence < 0.85 ? (
              <Button variant="ghost" size="sm" onClick={() => void analyzeWithAi()} disabled={isAnalyzing}>
                Ask AI
              </Button>
            ) : null}
            <Button size="sm" onClick={() => routeToSlug(activeRoute.slug, value)} disabled={!isAvailable}>
              Open tool
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
