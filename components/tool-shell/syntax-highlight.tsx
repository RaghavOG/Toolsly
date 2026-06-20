"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type JsonHighlightProps = {
  value: unknown;
  className?: string;
};

function highlightJsonString(json: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let i = 0;
  let key = 0;

  const push = (text: string, className: string) => {
    if (!text) return;
    nodes.push(
      <span key={key++} className={className}>
        {text}
      </span>,
    );
  };

  while (i < json.length) {
    const ch = json[i];

    if (ch === '"') {
      let end = i + 1;
      while (end < json.length) {
        if (json[end] === "\\") {
          end += 2;
          continue;
        }
        if (json[end] === '"') break;
        end++;
      }
      const str = json.slice(i, end + 1);
      const isKey = json.slice(end + 1).match(/^\s*:/);
      push(str, isKey ? "text-cyan-400" : "text-emerald-400");
      i = end + 1;
      continue;
    }

    if (/[0-9-]/.test(ch)) {
      let end = i;
      while (end < json.length && /[0-9.eE+-]/.test(json[end])) end++;
      push(json.slice(i, end), "text-amber-300");
      i = end;
      continue;
    }

    if (json.slice(i, i + 4) === "true" || json.slice(i, i + 5) === "false") {
      const len = json[i] === "t" ? 4 : 5;
      push(json.slice(i, i + len), "text-violet-400");
      i += len;
      continue;
    }

    if (json.slice(i, i + 4) === "null") {
      push("null", "text-slate-400 italic");
      i += 4;
      continue;
    }

    if ("{}[]:,".includes(ch)) {
      push(ch, "text-slate-500");
      i++;
      continue;
    }

    push(ch, "text-slate-300");
    i++;
  }

  return nodes;
}

export function JsonHighlight({ value, className }: JsonHighlightProps) {
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  return (
    <pre
      className={cn(
        "overflow-auto rounded-lg border border-border/60 bg-[#0d1117] p-4 font-mono text-[13px] leading-relaxed text-slate-200",
        className,
      )}
    >
      <code>{highlightJsonString(text)}</code>
    </pre>
  );
}

export function JwtPartInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const parts = value.trim().split(".");
  const hasThreeParts = parts.length === 3 && value.trim().length > 0;

  return (
    <div className="flex h-full min-h-[320px] flex-col overflow-hidden rounded-lg border border-border bg-[#0d1117]">
      {hasThreeParts ? (
        <div className="border-b border-border/60 bg-[#161b22] px-4 py-2 font-mono text-xs leading-relaxed break-all">
          <span className="text-cyan-400">{parts[0]}</span>
          <span className="text-slate-600">.</span>
          <span className="text-emerald-400">{parts[1]}</span>
          <span className="text-slate-600">.</span>
          <span className="text-amber-400">{parts[2]}</span>
        </div>
      ) : null}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        placeholder="Paste JWT — header.payload.signature"
        className="min-h-0 flex-1 resize-none bg-transparent px-4 py-3 font-mono text-[13px] leading-relaxed text-slate-200 placeholder:text-slate-600 focus:outline-none"
      />
      {hasThreeParts ? (
        <div className="flex gap-3 border-t border-border/60 bg-[#161b22] px-4 py-2 text-[11px] font-medium uppercase tracking-wide">
          <span className="text-cyan-400">Header</span>
          <span className="text-emerald-400">Payload</span>
          <span className="text-amber-400">Signature</span>
        </div>
      ) : null}
    </div>
  );
}

export function ColorizedSecret({ value, className }: { value: string; className?: string }) {
  const charTone = (ch: string) => {
    if (/[A-Z]/.test(ch)) return "text-sky-400";
    if (/[a-z]/.test(ch)) return "text-emerald-400";
    if (/[0-9]/.test(ch)) return "text-amber-300";
    return "text-rose-400";
  };

  return (
    <p className={cn("break-all font-mono text-2xl leading-relaxed sm:text-3xl", className)}>
      {value.split("").map((ch, i) => (
        <span key={`${i}-${ch}`} className={charTone(ch)}>
          {ch}
        </span>
      ))}
    </p>
  );
}

export function UrlBreakdown({
  protocol,
  host,
  pathname,
  search,
  params,
  hash,
}: {
  protocol: string;
  host: string;
  pathname: string;
  search: string;
  params: [string, string][];
  hash: string;
}) {
  return (
    <div className="space-y-3 rounded-lg border border-border/60 bg-[#0d1117] p-4 font-mono text-sm">
      <div className="flex flex-wrap items-baseline gap-1 break-all text-base leading-relaxed">
        <span className="text-sky-400">{protocol}</span>
        <span className="text-slate-500">{"//"}</span>
        <span className="text-emerald-400">{host}</span>
        <span className="text-violet-400">{pathname}</span>
        {search ? <span className="text-amber-300">{search}</span> : null}
        {hash ? <span className="text-rose-400">{hash}</span> : null}
      </div>

      <div className="grid gap-2 border-t border-border/40 pt-3 text-[13px]">
        <Row label="Protocol" value={protocol} tone="text-sky-400" hint="URL scheme" />
        <Row label="Host" value={host} tone="text-emerald-400" hint="hostname + port" />
        <Row label="Path" value={pathname || "/"} tone="text-violet-400" hint="resource path" />
        <Row label="Query" value={search || "(none)"} tone="text-amber-300" hint="search string" />
        <Row label="Hash" value={hash || "(none)"} tone="text-rose-400" hint="fragment" />
      </div>

      {params.length > 0 ? (
        <div className="border-t border-border/40 pt-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Query params</p>
          <div className="flex flex-wrap gap-2">
            {params.map(([k, v]) => (
              <span
                key={`${k}=${v}`}
                className="inline-flex items-center gap-1 rounded-md border border-border/50 bg-[#161b22] px-2.5 py-1 text-xs"
              >
                <span className="text-cyan-400">{k}</span>
                <span className="text-slate-600">=</span>
                <span className="text-emerald-400">{v}</span>
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Row({ label, value, tone, hint }: { label: string; value: string; tone: string; hint: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
      <span className="w-20 shrink-0 text-xs uppercase tracking-wide text-slate-500">{label}</span>
      <span className={cn("font-medium", tone)}>{value}</span>
      <span className="text-xs text-slate-600">— {hint}</span>
    </div>
  );
}
