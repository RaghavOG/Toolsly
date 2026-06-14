"use client";

import { useSmartInput } from "@/components/intelligence/smart-input-provider";
import { Button } from "@/components/ui/button";
import { toolMap } from "@/features/tools/registry";
import { hasOpenAiConfigured } from "@/lib/storage/openai-settings";
import { cn } from "@/lib/utils/cn";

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

  const activeRoute = nlRoute ?? (detection ? { slug: detection.toolSlug, label: detection.label, confidence: detection.confidence, reason: detection.reason } : null);
  const targetTool = activeRoute ? toolMap[activeRoute.slug] : null;
  const isAvailable = targetTool?.status === "available";
  const confidencePercent = activeRoute ? Math.round(activeRoute.confidence * 100) : 0;
  const isNl = Boolean(nlRoute);

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border-2 border-dashed border-border bg-bg-secondary transition-colors",
          "focus-within:border-accent/50 focus-within:bg-bg-primary",
          variant === "hero" ? "p-1" : "p-0.5",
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
          placeholder="Paste data, drop a file, or type: convert json to ts"
          className={cn(
            "w-full resize-none bg-transparent text-text-primary outline-none placeholder:text-text-muted",
            variant === "hero" ? "min-h-[120px] px-4 py-4 text-sm" : "min-h-[80px] px-3 py-3 text-sm",
            isNl ? "font-sans" : "font-mono",
          )}
        />

        {isAnalyzing ? (
          <div className="absolute right-3 top-3 flex items-center gap-2 rounded-full bg-bg-primary px-3 py-1 text-xs text-text-muted shadow-sm">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            Analyzing…
          </div>
        ) : null}
      </div>

      {activeRoute && value.trim() ? (
        <div
          className={cn(
            "mt-3 flex flex-col gap-3 rounded-xl border border-border bg-bg-secondary p-4 sm:flex-row sm:items-center sm:justify-between",
            activeRoute.confidence >= 0.9 && "border-accent/30 bg-accent-soft/30",
          )}
        >
          <div className="min-w-0">
            <p className="text-sm font-medium text-text-primary">
              {isNl ? "Intent" : "Detected"}:{" "}
              <span className="text-accent">{activeRoute.label}</span>
              <span className="ml-2 text-xs font-normal text-text-muted">{confidencePercent}%</span>
            </p>
            <p className="mt-0.5 truncate text-xs text-text-secondary">{activeRoute.reason}</p>
            {aiSuggestion ? (
              <p className="mt-1 text-xs text-text-muted">
                AI: {aiSuggestion.toolName} — {aiSuggestion.explanation}
              </p>
            ) : null}
            {!isAvailable && targetTool ? (
              <p className="mt-1 text-xs text-text-muted">Coming soon</p>
            ) : null}
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {hasOpenAiConfigured() && !isNl && detection && detection.confidence < 0.85 ? (
              <Button variant="ghost" size="sm" onClick={() => void analyzeWithAi()} disabled={isAnalyzing}>
                Ask AI
              </Button>
            ) : null}
            <Button size="sm" onClick={() => routeToSlug(activeRoute.slug, value)} disabled={!isAvailable}>
              Open {targetTool?.name ?? activeRoute.label}
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-center text-xs text-text-muted">
          Drop files anywhere · paste on this page · try &quot;format json&quot;
        </p>
      )}
    </div>
  );
}
