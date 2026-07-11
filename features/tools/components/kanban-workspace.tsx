"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Columns3, Plus, Trash2 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { toolCategoryMap } from "@/features/tools/registry";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "toolsly-kanban";

type Card = { id: string; text: string };
type Column = { id: string; title: string; cards: Card[] };
type Board = { columns: Column[] };

const DEFAULT_BOARD: Board = {
  columns: [
    {
      id: "todo",
      title: "To do",
      cards: [
        { id: "c1", text: "Ship Toolsly SEO" },
        { id: "c2", text: "Polish tool UIs" },
      ],
    },
    {
      id: "doing",
      title: "Doing",
      cards: [{ id: "c3", text: "Build kanban board" }],
    },
    {
      id: "done",
      title: "Done",
      cards: [{ id: "c4", text: "Local-first checklist" }],
    },
  ],
};

function loadBoard(): Board {
  if (typeof window === "undefined") return DEFAULT_BOARD;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BOARD;
    const parsed = JSON.parse(raw) as Board;
    if (!parsed?.columns?.length) return DEFAULT_BOARD;
    return parsed;
  } catch {
    return DEFAULT_BOARD;
  }
}

export function KanbanWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [board, setBoard] = useState<Board>(DEFAULT_BOARD);
  const [mounted, setMounted] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [dragging, setDragging] = useState<{ cardId: string; fromColumnId: string } | null>(null);
  const [overColumnId, setOverColumnId] = useState<string | null>(null);

  useEffect(() => {
    setBoard(loadBoard());
    setMounted(true);
  }, []);

  const persist = useCallback((next: Board) => {
    setBoard(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const cardCount = useMemo(
    () => board.columns.reduce((sum, column) => sum + column.cards.length, 0),
    [board.columns],
  );

  const addCard = (columnId: string) => {
    const text = (drafts[columnId] ?? "").trim();
    if (!text) return;
    persist({
      columns: board.columns.map((column) =>
        column.id === columnId
          ? { ...column, cards: [...column.cards, { id: crypto.randomUUID(), text }] }
          : column,
      ),
    });
    setDrafts((prev) => ({ ...prev, [columnId]: "" }));
  };

  const removeCard = (columnId: string, cardId: string) => {
    persist({
      columns: board.columns.map((column) =>
        column.id === columnId
          ? { ...column, cards: column.cards.filter((card) => card.id !== cardId) }
          : column,
      ),
    });
  };

  const moveCard = (cardId: string, fromColumnId: string, toColumnId: string, toIndex?: number) => {
    if (fromColumnId === toColumnId && toIndex === undefined) return;

    const fromColumn = board.columns.find((c) => c.id === fromColumnId);
    const card = fromColumn?.cards.find((c) => c.id === cardId);
    if (!card) return;

    const nextColumns = board.columns.map((column) => {
      if (column.id === fromColumnId) {
        return { ...column, cards: column.cards.filter((c) => c.id !== cardId) };
      }
      return column;
    });

    persist({
      columns: nextColumns.map((column) => {
        if (column.id !== toColumnId) return column;
        const cards = [...column.cards];
        const index = toIndex === undefined ? cards.length : Math.max(0, Math.min(toIndex, cards.length));
        cards.splice(index, 0, card);
        return { ...column, cards };
      }),
    });
  };

  const addColumn = () => {
    const title = window.prompt("Column name");
    if (!title?.trim()) return;
    persist({
      columns: [
        ...board.columns,
        { id: crypto.randomUUID(), title: title.trim(), cards: [] },
      ],
    });
  };

  const removeColumn = (columnId: string) => {
    if (board.columns.length <= 1) return;
    persist({ columns: board.columns.filter((column) => column.id !== columnId) });
  };

  if (!mounted) {
    return (
      <ToolLayout
        toolbar={
          <ToolToolbar
            slug={tool.slug}
            title={tool.name}
            description={tool.description}
            icon={<Columns3 className="size-5" />}
            breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          />
        }
      >
        <div className="py-10 text-center text-sm text-muted-foreground">Loading board…</div>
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
          icon={<Columns3 className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <Button variant="outline" size="sm" onClick={addColumn}>
              <Plus className="size-3.5" />
              Column
            </Button>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Columns", value: String(board.columns.length), tone: "muted" }]}
          right={[{ label: "Cards", value: String(cardCount), tone: "success" }]}
        />
      }
    >
      <div className="flex min-w-0 gap-4 overflow-x-auto pb-4">
        {board.columns.map((column) => (
          <section
            key={column.id}
            onDragOver={(e) => {
              e.preventDefault();
              setOverColumnId(column.id);
            }}
            onDragLeave={() => setOverColumnId((id) => (id === column.id ? null : id))}
            onDrop={(e) => {
              e.preventDefault();
              if (!dragging) return;
              moveCard(dragging.cardId, dragging.fromColumnId, column.id);
              setDragging(null);
              setOverColumnId(null);
            }}
            className={cn(
              "flex w-72 shrink-0 flex-col rounded-2xl border bg-muted/20",
              overColumnId === column.id ? "border-accent/50 bg-accent/5" : "border-border",
            )}
          >
            <header className="flex items-center justify-between gap-2 border-b border-border px-3 py-3">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">{column.title}</h2>
                <p className="text-xs text-muted-foreground">{column.cards.length} cards</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeColumn(column.id)}
                disabled={board.columns.length <= 1}
                aria-label={`Delete ${column.title}`}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </header>

            <div className="flex min-h-[220px] flex-1 flex-col gap-2 p-3">
              {column.cards.map((card, index) => (
                <article
                  key={card.id}
                  draggable
                  onDragStart={() => setDragging({ cardId: card.id, fromColumnId: column.id })}
                  onDragEnd={() => {
                    setDragging(null);
                    setOverColumnId(null);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!dragging) return;
                    moveCard(dragging.cardId, dragging.fromColumnId, column.id, index);
                    setDragging(null);
                    setOverColumnId(null);
                  }}
                  className={cn(
                    "cursor-grab rounded-xl border border-border bg-card px-3 py-2.5 shadow-sm active:cursor-grabbing",
                    dragging?.cardId === card.id && "opacity-50",
                  )}
                >
                  <div className="flex items-start gap-2">
                    <p className="min-w-0 flex-1 text-sm leading-relaxed">{card.text}</p>
                    <button
                      type="button"
                      onClick={() => removeCard(column.id, card.id)}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                      aria-label="Delete card"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </article>
              ))}

              {!column.cards.length ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">
                  Drop cards here
                </p>
              ) : null}
            </div>

            <div className="border-t border-border p-3">
              <div className="flex gap-2">
                <Input
                  value={drafts[column.id] ?? ""}
                  onChange={(e) => setDrafts((prev) => ({ ...prev, [column.id]: e.target.value }))}
                  placeholder="Add card…"
                  onKeyDown={(e) => e.key === "Enter" && addCard(column.id)}
                  className="h-9"
                />
                <Button size="sm" className="h-9" onClick={() => addCard(column.id)}>
                  <Plus className="size-3.5" />
                </Button>
              </div>
            </div>
          </section>
        ))}
      </div>
    </ToolLayout>
  );
}
