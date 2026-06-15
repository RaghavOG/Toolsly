"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { toolCategoryMap } from "@/features/tools/registry";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

type Props = { tool: ToolDefinition; defaultSeconds?: number; pomodoro?: boolean };

export function TimerWorkspace({ tool, defaultSeconds = 300, pomodoro = false }: Props) {
  const category = toolCategoryMap[tool.category];
  const [seconds, setSeconds] = useState(defaultSeconds);
  const [initial, setInitial] = useState(defaultSeconds);
  const [running, setRunning] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(Math.floor(defaultSeconds / 60));
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setRunning(false);
          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            new Notification(pomodoro ? "Pomodoro complete!" : "Timer finished!");
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [running, pomodoro]);

  const reset = useCallback(() => {
    setRunning(false);
    setSeconds(initial);
  }, [initial]);

  const setDuration = useCallback((mins: number) => {
    const total = mins * 60;
    setCustomMinutes(mins);
    setInitial(total);
    setSeconds(total);
    setRunning(false);
  }, []);

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Timer className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={reset}>
                <RotateCcw className="size-3.5" />
              </Button>
              <Button size="sm" onClick={() => setRunning((r) => !r)} disabled={seconds === 0}>
                {running ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                {running ? "Pause" : "Start"}
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Duration", value: formatTime(initial), tone: "muted" }]}
          right={[{ label: "Status", value: running ? "Running" : seconds === 0 ? "Done ✓" : "Ready", tone: running ? "success" : "muted" }]}
        />
      }
    >
      <div className="flex min-h-[360px] flex-col items-center justify-center gap-6 rounded-lg border border-border bg-card p-8">
        <p className="font-mono text-6xl tabular-nums tracking-tight text-[var(--accent-primary)]">{formatTime(seconds)}</p>
        {pomodoro ? (
          <div className="flex flex-wrap justify-center gap-2">
            {[25, 5, 15].map((m) => (
              <Button key={m} variant={initial === m * 60 ? "default" : "outline"} size="sm" onClick={() => setDuration(m)}>
                {m} min{m === 25 ? " (work)" : m === 5 ? " (break)" : " (long)"}
              </Button>
            ))}
          </div>
        ) : (
          <div className="flex items-end gap-2">
            <div className="space-y-1">
              <Label htmlFor="mins">Minutes</Label>
              <Input id="mins" type="number" min={1} max={999} value={customMinutes} onChange={(e) => setCustomMinutes(Number(e.target.value))} className="w-24" />
            </div>
            <Button variant="outline" onClick={() => setDuration(customMinutes)}>
              Set
            </Button>
          </div>
        )}
        <p className="text-xs text-muted-foreground">Runs entirely in your browser. Enable notifications for alerts.</p>
      </div>
    </ToolLayout>
  );
}
