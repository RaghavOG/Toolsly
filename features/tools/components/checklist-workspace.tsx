"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckSquare, Plus, Trash2 } from "lucide-react";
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
    persist([...items, { id: crypto.randomUUID(), text: draft.trim(), done: false }]);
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

  if (!mounted) return null;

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
      <div className="mx-auto max-w-xl space-y-4">
        <div className="flex gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a task..."
            onKeyDown={(e) => e.key === "Enter" && addItem()}
          />
          <Button onClick={addItem}>
            <Plus className="size-4" />
          </Button>
        </div>
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2">
              <button type="button" onClick={() => toggle(item.id)} className={cn("size-5 rounded border", item.done && "bg-primary")} aria-label="Toggle" />
              <span className={cn("flex-1 text-sm", item.done && "text-muted-foreground line-through")}>{item.text}</span>
              <Button variant="ghost" size="sm" onClick={() => remove(item.id)}>
                <Trash2 className="size-3.5" />
              </Button>
            </li>
          ))}
        </ul>
        {!items.length ? <p className="text-center text-sm text-muted-foreground">Your checklist is empty</p> : null}
      </div>
    </ToolLayout>
  );
}
