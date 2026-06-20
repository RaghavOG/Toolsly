"use client";

import type { ReactNode } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "cyan" | "emerald" | "amber" | "violet" | "rose";
}) {
  const tones = {
    default: "border-border/60 bg-card text-foreground",
    cyan: "border-cyan-500/30 bg-cyan-500/5 text-cyan-400",
    emerald: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400",
    amber: "border-amber-500/30 bg-amber-500/5 text-amber-400",
    violet: "border-violet-500/30 bg-violet-500/5 text-violet-400",
    rose: "border-rose-500/30 bg-rose-500/5 text-rose-400",
  };

  return (
    <div className={cn("rounded-xl border px-4 py-3", tones[tone])}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function CopyChip({
  label,
  value,
  mono = true,
  className,
}: {
  label: string;
  value: string;
  mono?: boolean;
  className?: string;
}) {
  const copy = () => {
    void navigator.clipboard.writeText(value);
    toast.success(`Copied ${label}`);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label}`}
      className={cn(
        "group flex w-full items-center justify-between gap-3 rounded-lg border border-border/60 bg-[#0d1117] px-3 py-2.5 text-left transition-colors hover:border-accent/40 hover:bg-muted/20",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className={cn("mt-0.5 truncate text-sm text-foreground", mono && "font-mono")}>{value}</p>
      </div>
      <Copy className="size-3.5 shrink-0 text-muted-foreground opacity-60 group-hover:opacity-100" />
    </button>
  );
}

export function MatchHighlight({ text, pattern }: { text: string; pattern: string }) {
  const parts: ReactNode[] = [];
  if (!pattern.trim()) {
    return <span className="whitespace-pre-wrap text-slate-300">{text || "Paste text to test against…"}</span>;
  }

  try {
    const regex = new RegExp(pattern, "g");
    let last = 0;
    let key = 0;
    for (const match of text.matchAll(regex)) {
      const start = match.index ?? 0;
      if (start > last) {
        parts.push(
          <span key={key++} className="text-slate-300">
            {text.slice(last, start)}
          </span>,
        );
      }
      parts.push(
        <mark key={key++} className="rounded bg-amber-400/25 px-0.5 text-amber-200 ring-1 ring-amber-400/40">
          {match[0]}
        </mark>,
      );
      last = start + match[0].length;
    }
    if (last < text.length) {
      parts.push(
        <span key={key++} className="text-slate-300">
          {text.slice(last)}
        </span>,
      );
    }
    if (parts.length === 0) {
      return <span className="whitespace-pre-wrap text-slate-300">{text}</span>;
    }
    return <span className="whitespace-pre-wrap font-mono text-sm leading-relaxed">{parts}</span>;
  } catch {
    return <span className="whitespace-pre-wrap text-slate-300">{text}</span>;
  }
}
