"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, CheckSquare, Circle, Plus, Trash2 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { toolCategoryMap } from "@/features/tools/registry";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "toolsly-checklist";

type Item = { id: string; text: string; done: boolean };

function loadItems(): Item[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Item[]) : [];
  } catch {
    return [];
  }
}

export function ChecklistWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [items, setItems] = useState<Item[]>([]);
  const [draft, setDraft] = useState("");
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");

  useEffect(() => {
    setItems(loadItems());
    setMounted(true);
  }, []);

  const persist = useCallback((next: Item[]) => {
    setItems(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const addItem = useCallback(() => {
    if (!draft.trim()) return;
    persist([{ id: crypto.randomUUID(), text: draft.trim(), done: false }, ...items]);
    setDraft("");
  }, [draft, items, persist]);

  const toggle = useCallback(
    (id: string) => {
      persist(items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
    },
    [items, persist],
  );

  const remove = useCallback(
    (id: string) => {
      persist(items.filter((item) => item.id !== id));
    },
    [items, persist],
  );

  const clearDone = useCallback(() => {
    persist(items.filter((item) => !item.done));
  }, [items, persist]);

  const doneCount = items.filter((i) => i.done).length;
  const progress = items.length ? Math.round((doneCount / items.length) * 100) : 0;
  const visible = items.filter((item) => {
    if (filter === "active") return !item.done;
    if (filter === "done") return item.done;
    return true;
  });

  if (!mounted) {
    return (
      <ToolLayout
        toolbar={
          <ToolToolbar
            slug={tool.slug}
            title={tool.name}
            description={tool.description}
            icon={<CheckSquare className="size-5" />}
            breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          />
        }
      >
        <div className="mx-auto max-w-xl py-10 text-center text-sm text-muted-foreground">
          Loading checklist…
        </div>
      </ToolLayout>
    );
  }

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<CheckSquare className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <Button variant="outline" size="sm" onClick={clearDone} disabled={!doneCount}>
              Clear done
            </Button>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Items", value: String(items.length), tone: "muted" }]}
          right={[{ label: "Done", value: `${doneCount}/${items.length}`, tone: "success" }]}
        />
      }
    >
      <div className="mx-auto w-full max-w-xl min-w-0 space-y-5">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Progress</p>
              <p className="text-xs text-muted-foreground">
                {doneCount} of {items.length} complete
              </p>
            </div>
            <span className="font-mono text-sm text-accent">{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a task…"
            onKeyDown={(e) => e.key === "Enter" && addItem()}
            className="h-11"
          />
          <Button onClick={addItem} className="h-11 px-4">
            <Plus className="size-4" />
            Add
          </Button>
        </div>

        <div className="flex flex-wrap gap-1">
          {(
            [
              ["all", "All"],
              ["active", "Active"],
              ["done", "Done"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                filter === id
                  ? "bg-accent text-accent-foreground"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <ul className="space-y-2">
          {visible.map((item) => (
            <li
              key={item.id}
              className={cn(
                "group flex items-center gap-3 rounded-xl border bg-card px-3 py-3 transition-colors",
                item.done ? "border-border/60 opacity-80" : "border-border hover:border-accent/30",
              )}
            >
              <button
                type="button"
                onClick={() => toggle(item.id)}
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                  item.done
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border text-transparent hover:border-accent",
                )}
                aria-label={item.done ? "Mark incomplete" : "Mark complete"}
              >
                {item.done ? <Check className="size-3.5" /> : <Circle className="size-3.5 opacity-0" />}
              </button>
              <span
                className={cn(
                  "min-w-0 flex-1 text-sm leading-relaxed",
                  item.done && "text-muted-foreground line-through",
                )}
              >
                {item.text}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => remove(item.id)}
                className="opacity-60 group-hover:opacity-100"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </li>
          ))}
        </ul>

        {!items.length ? (
          <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
            <CheckSquare className="mx-auto size-8 text-muted-foreground/50" />
            <p className="mt-3 text-sm font-medium">Your checklist is empty</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Add a task above — it stays in this browser only.
            </p>
          </div>
        ) : !visible.length ? (
          <p className="text-center text-sm text-muted-foreground">No tasks in this filter</p>
        ) : null}
      </div>
    </ToolLayout>
  );
}
