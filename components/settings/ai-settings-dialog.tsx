"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getOpenAiApiKey,
  hasOpenAiConfigured,
  isAiGuidanceEnabled,
  setAiGuidanceEnabled,
  setOpenAiApiKey,
  subscribeToAiSettings,
} from "@/lib/storage/openai-settings";
import { cn } from "@/lib/utils/cn";

type AiSettingsDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function AiSettingsDialog({ open, onClose }: AiSettingsDialogProps) {
  const configured = useSyncExternalStore(subscribeToAiSettings, hasOpenAiConfigured, () => false);
  const guidanceEnabled = useSyncExternalStore(subscribeToAiSettings, isAiGuidanceEnabled, () => true);

  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      setApiKey(getOpenAiApiKey() ?? "");
      setSaved(false);
    }
  }, [open]);

  const handleSave = useCallback(() => {
    setOpenAiApiKey(apiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [apiKey]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close settings"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-xl border border-border bg-bg-primary p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-text-primary">AI Guidance</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Your API key stays in your browser only. Used for smart routing and tool suggestions.
        </p>

        <div className="mt-5 space-y-4">
          <div className="space-y-2">
            <label htmlFor="openai-key" className="text-sm font-medium text-text-primary">
              OpenAI API Key
            </label>
            <div className="flex gap-2">
              <Input
                id="openai-key"
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="font-mono"
                autoComplete="off"
              />
              <Button variant="ghost" size="sm" onClick={() => setShowKey((v) => !v)}>
                {showKey ? "Hide" : "Show"}
              </Button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={guidanceEnabled}
              onChange={(e) => setAiGuidanceEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-accent"
            />
            <span className="text-sm text-text-secondary">
              Enable AI routing for ambiguous input
            </span>
          </label>

          <div className="rounded-lg border border-border bg-bg-secondary p-3 text-xs text-text-muted">
            <p className="font-medium text-text-secondary">Privacy</p>
            <p className="mt-1">
              Keys are stored in localStorage on this device. Input snippets are sent to OpenAI
              only when detection is uncertain and guidance is enabled.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <span className={cn("text-xs text-success", !saved && "invisible")}>Saved</span>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {configured ? "Update key" : "Save key"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AiSettingsButton() {
  const [open, setOpen] = useState(false);
  const configured = useSyncExternalStore(subscribeToAiSettings, hasOpenAiConfigured, () => false);

  return (
    <>
      <button
        type="button"
        aria-label="AI settings"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-medium transition-colors",
          "hover:bg-bg-secondary hover:text-text-primary",
          configured ? "text-accent" : "text-text-secondary",
        )}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2zM5 16l.75 2.25L8 19l-2.25.75L5 22l-.75-2.25L2 19l2.25-.75L5 16zM19 14l.5 1.5L21 16l-1.5.5L19 18l-.5-1.5L17 16l1.5-.5L19 14z"
            fill="currentColor"
          />
        </svg>
        <span className="hidden sm:inline">AI</span>
      </button>
      <AiSettingsDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
