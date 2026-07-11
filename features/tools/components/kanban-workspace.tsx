"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Columns3, GripVertical, Palette, Plus, Trash2 } from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { toolCategoryMap } from "@/features/tools/registry";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "toolsly-kanban-v2";

type ColumnColor = "slate" | "cyan" | "violet" | "emerald" | "amber" | "rose" | "blue";

type Card = { id: string; text: string };
type Column = { id: string; title: string; color: ColumnColor; cards: Card[] };
type Board = { columns: Column[] };

const COLUMN_COLORS: {
  id: ColumnColor;
  label: string;
  swatch: string;
  accent: string;
  soft: string;
  ring: string;
}[] = [
  { id: "slate", label: "Slate", swatch: "#94a3b8", accent: "#64748b", soft: "rgba(100, 116, 139, 0.12)", ring: "ring-slate-400/40" },
  { id: "cyan", label: "Cyan", swatch: "#22d3ee", accent: "#06b6d4", soft: "rgba(6, 182, 212, 0.12)", ring: "ring-cyan-400/40" },
  { id: "violet", label: "Violet", swatch: "#a78bfa", accent: "#8b5cf6", soft: "rgba(139, 92, 246, 0.12)", ring: "ring-violet-400/40" },
  { id: "emerald", label: "Emerald", swatch: "#34d399", accent: "#10b981", soft: "rgba(16, 185, 129, 0.12)", ring: "ring-emerald-400/40" },
  { id: "amber", label: "Amber", swatch: "#fbbf24", accent: "#f59e0b", soft: "rgba(245, 158, 11, 0.14)", ring: "ring-amber-400/40" },
  { id: "rose", label: "Rose", swatch: "#fb7185", accent: "#f43f5e", soft: "rgba(244, 63, 94, 0.12)", ring: "ring-rose-400/40" },
  { id: "blue", label: "Blue", swatch: "#60a5fa", accent: "#3b82f6", soft: "rgba(59, 130, 246, 0.12)", ring: "ring-blue-400/40" },
];

const colorMeta = Object.fromEntries(COLUMN_COLORS.map((c) => [c.id, c])) as Record<
  ColumnColor,
  (typeof COLUMN_COLORS)[number]
>;

const DEFAULT_BOARD: Board = {
  columns: [
    {
      id: "todo",
      title: "To do",
      color: "slate",
      cards: [
        { id: "c1", text: "Ship Toolsly SEO" },
        { id: "c2", text: "Polish tool UIs" },
      ],
    },
    {
      id: "doing",
      title: "Doing",
      color: "cyan",
      cards: [{ id: "c3", text: "Build kanban board" }],
    },
    {
      id: "done",
      title: "Done",
      color: "emerald",
      cards: [{ id: "c4", text: "Local-first checklist" }],
    },
  ],
};

function normalizeBoard(raw: unknown): Board {
  if (!raw || typeof raw !== "object") return DEFAULT_BOARD;
  const columns = (raw as Board).columns;
  if (!Array.isArray(columns) || columns.length === 0) return DEFAULT_BOARD;
  return {
    columns: columns.map((column, index) => ({
      id: column.id || crypto.randomUUID(),
      title: column.title || `Column ${index + 1}`,
      color: COLUMN_COLORS.some((c) => c.id === column.color) ? column.color : "slate",
      cards: Array.isArray(column.cards)
        ? column.cards.map((card) => ({
            id: card.id || crypto.randomUUID(),
            text: card.text || "",
          }))
        : [],
    })),
  };
}

function loadBoard(): Board {
  if (typeof window === "undefined") return DEFAULT_BOARD;
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem("toolsly-kanban");
    if (!raw) return DEFAULT_BOARD;
    return normalizeBoard(JSON.parse(raw));
  } catch {
    return DEFAULT_BOARD;
  }
}

function findContainer(board: Board, id: string): string | null {
  if (board.columns.some((column) => column.id === id)) return id;
  const column = board.columns.find((c) => c.cards.some((card) => card.id === id));
  return column?.id ?? null;
}

function CardFace({
  text,
  onDelete,
  dragProps,
  isDragging,
}: {
  text: string;
  onDelete?: () => void;
  dragProps?: React.HTMLAttributes<HTMLDivElement>;
  isDragging?: boolean;
}) {
  return (
    <div
      {...dragProps}
      className={cn(
        "group flex cursor-grab touch-none items-start gap-2 rounded-xl border border-border bg-card px-2.5 py-2.5 shadow-sm transition-shadow active:cursor-grabbing",
        isDragging && "shadow-lg ring-2 ring-accent/30",
        dragProps?.className,
      )}
    >
      <span className="mt-0.5 text-muted-foreground/70" aria-hidden>
        <GripVertical className="size-3.5" />
      </span>
      <p className="min-w-0 flex-1 text-sm leading-relaxed">{text}</p>
      {onDelete ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="shrink-0 cursor-pointer text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:text-destructive"
          aria-label="Delete card"
        >
          <Trash2 className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

function SortableCard({
  card,
  onDelete,
}: {
  card: Card;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: "card" },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(isDragging && "opacity-40")}
    >
      <CardFace
        text={card.text}
        onDelete={onDelete}
        isDragging={isDragging}
        dragProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

function SortableColumn({
  column,
  draft,
  onDraftChange,
  onAddCard,
  onRemoveCard,
  onRemoveColumn,
  onColorChange,
  onTitleChange,
  canDelete,
}: {
  column: Column;
  draft: string;
  onDraftChange: (value: string) => void;
  onAddCard: () => void;
  onRemoveCard: (cardId: string) => void;
  onRemoveColumn: () => void;
  onColorChange: (color: ColumnColor) => void;
  onTitleChange: (title: string) => void;
  canDelete: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging, isOver } = useSortable({
    id: column.id,
    data: { type: "column" },
  });
  const [colorOpen, setColorOpen] = useState(false);
  const meta = colorMeta[column.color] ?? colorMeta.slate;

  return (
    <section
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        borderTopColor: meta.accent,
        backgroundColor: meta.soft,
      }}
      className={cn(
        "flex h-[min(70vh,640px)] w-72 shrink-0 flex-col overflow-visible rounded-2xl border border-border border-t-4 shadow-sm",
        isDragging && "opacity-60 shadow-xl ring-2 ring-accent/20",
        isOver && cn("ring-2", meta.ring),
      )}
    >
      <header
        className="relative z-10 flex shrink-0 cursor-grab touch-none items-start gap-1 rounded-t-[0.9rem] border-b border-border px-2 py-2.5 active:cursor-grabbing"
        style={{ backgroundColor: meta.soft }}
        {...attributes}
        {...listeners}
      >
        <span className="mt-1 rounded p-1 text-muted-foreground" aria-hidden>
          <GripVertical className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <input
            value={column.title}
            onChange={(e) => onTitleChange(e.target.value)}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="w-full min-w-0 cursor-text bg-transparent text-sm font-semibold outline-none"
          />
          <p className="text-xs text-muted-foreground">{column.cards.length} cards</p>
        </div>
        <div
          className="relative z-30 flex items-center"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setColorOpen((open) => !open);
            }}
            aria-label="Column color"
            className="cursor-pointer"
          >
            <span
              className="mr-1 size-3 rounded-full border border-border"
              style={{ backgroundColor: meta.swatch }}
            />
            <Palette className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onRemoveColumn();
            }}
            disabled={!canDelete}
            aria-label={`Delete ${column.title}`}
            className="cursor-pointer"
          >
            <Trash2 className="size-3.5" />
          </Button>
          {colorOpen ? (
            <div
              className="absolute top-9 right-0 z-50 flex gap-1.5 rounded-xl border border-border bg-card p-2 shadow-lg"
              onPointerDown={(e) => e.stopPropagation()}
            >
              {COLUMN_COLORS.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  title={color.label}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onColorChange(color.id);
                    setColorOpen(false);
                  }}
                  className={cn(
                    "size-6 cursor-pointer rounded-full border border-black/10 transition hover:scale-110",
                    column.color === color.id && "ring-2 ring-offset-2 ring-offset-card ring-foreground/50",
                  )}
                  style={{ backgroundColor: color.swatch }}
                />
              ))}
            </div>
          ) : null}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-2.5">
        <SortableContext items={column.cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
          <div className="flex min-h-full flex-col gap-2">
            {column.cards.map((card) => (
              <SortableCard key={card.id} card={card} onDelete={() => onRemoveCard(card.id)} />
            ))}
            {!column.cards.length ? (
              <p className="rounded-lg border border-dashed border-border px-3 py-10 text-center text-xs text-muted-foreground">
                Drop cards here
              </p>
            ) : null}
          </div>
        </SortableContext>
      </div>

      <div className="shrink-0 rounded-b-2xl border-t border-border bg-background/40 p-2.5">
        <div className="flex gap-2">
          <Input
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            placeholder="Add card…"
            onKeyDown={(e) => e.key === "Enter" && onAddCard()}
            className="h-9"
          />
          <Button size="sm" className="h-9" onClick={onAddCard}>
            <Plus className="size-3.5" />
          </Button>
        </div>
      </div>
    </section>
  );
}

export function KanbanWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [board, setBoard] = useState<Board>(DEFAULT_BOARD);
  const [mounted, setMounted] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<"card" | "column" | null>(null);
  const [columnDialogOpen, setColumnDialogOpen] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState("New column");
  const [newColumnColor, setNewColumnColor] = useState<ColumnColor>("slate");

  useEffect(() => {
    setBoard(loadBoard());
    setMounted(true);
  }, []);

  const persist = useCallback((next: Board) => {
    setBoard(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  const cardCount = useMemo(
    () => board.columns.reduce((sum, column) => sum + column.cards.length, 0),
    [board.columns],
  );

  const activeCard = useMemo(() => {
    if (!activeId || activeType !== "card") return null;
    for (const column of board.columns) {
      const card = column.cards.find((c) => c.id === activeId);
      if (card) return card;
    }
    return null;
  }, [activeId, activeType, board.columns]);

  const activeColumn = useMemo(() => {
    if (!activeId || activeType !== "column") return null;
    return board.columns.find((column) => column.id === activeId) ?? null;
  }, [activeId, activeType, board.columns]);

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

  const openColumnDialog = () => {
    setNewColumnTitle("New column");
    setNewColumnColor(COLUMN_COLORS[board.columns.length % COLUMN_COLORS.length].id);
    setColumnDialogOpen(true);
  };

  const confirmAddColumn = () => {
    const title = newColumnTitle.trim();
    if (!title) return;
    persist({
      columns: [
        ...board.columns,
        {
          id: crypto.randomUUID(),
          title,
          color: newColumnColor,
          cards: [],
        },
      ],
    });
    setColumnDialogOpen(false);
  };

  const removeColumn = (columnId: string) => {
    if (board.columns.length <= 1) return;
    persist({ columns: board.columns.filter((column) => column.id !== columnId) });
  };

  const onDragStart = (event: DragStartEvent) => {
    const type = event.active.data.current?.type === "column" ? "column" : "card";
    setActiveType(type);
    setActiveId(String(event.active.id));
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    if (active.data.current?.type === "column") return;

    const activeContainer = findContainer(board, String(active.id));
    const overContainer = findContainer(board, String(over.id));
    if (!activeContainer || !overContainer || activeContainer === overContainer) return;

    const activeColumn = board.columns.find((c) => c.id === activeContainer);
    const overColumn = board.columns.find((c) => c.id === overContainer);
    if (!activeColumn || !overColumn) return;

    const activeIndex = activeColumn.cards.findIndex((card) => card.id === active.id);
    if (activeIndex < 0) return;

    const overIsColumn = overColumn.id === over.id;
    const overIndex = overIsColumn
      ? overColumn.cards.length
      : overColumn.cards.findIndex((card) => card.id === over.id);

    const moving = activeColumn.cards[activeIndex];
    persist({
      columns: board.columns.map((column) => {
        if (column.id === activeContainer) {
          return { ...column, cards: column.cards.filter((card) => card.id !== active.id) };
        }
        if (column.id === overContainer) {
          const cards = [...column.cards];
          const insertAt = overIndex < 0 ? cards.length : overIndex;
          cards.splice(insertAt, 0, moving);
          return { ...column, cards };
        }
        return column;
      }),
    });
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveType(null);
    if (!over) return;

    if (active.data.current?.type === "column") {
      const oldIndex = board.columns.findIndex((column) => column.id === active.id);
      const newIndex = board.columns.findIndex((column) => column.id === over.id);
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;
      persist({ columns: arrayMove(board.columns, oldIndex, newIndex) });
      return;
    }

    const activeContainer = findContainer(board, String(active.id));
    const overContainer = findContainer(board, String(over.id));
    if (!activeContainer || !overContainer) return;

    if (activeContainer === overContainer) {
      const column = board.columns.find((c) => c.id === activeContainer);
      if (!column) return;
      const oldIndex = column.cards.findIndex((card) => card.id === active.id);
      const newIndex =
        over.id === overContainer
          ? column.cards.length - 1
          : column.cards.findIndex((card) => card.id === over.id);
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;
      persist({
        columns: board.columns.map((c) =>
          c.id === activeContainer ? { ...c, cards: arrayMove(c.cards, oldIndex, newIndex) } : c,
        ),
      });
    }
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
            <Button variant="outline" size="sm" onClick={openColumnDialog}>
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
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        <SortableContext items={board.columns.map((column) => column.id)} strategy={horizontalListSortingStrategy}>
          <div className="flex min-w-0 gap-4 overflow-x-auto pb-2">
            {board.columns.map((column) => (
              <SortableColumn
                key={column.id}
                column={column}
                draft={drafts[column.id] ?? ""}
                onDraftChange={(value) => setDrafts((prev) => ({ ...prev, [column.id]: value }))}
                onAddCard={() => addCard(column.id)}
                onRemoveCard={(cardId) => removeCard(column.id, cardId)}
                onRemoveColumn={() => removeColumn(column.id)}
                onColorChange={(color) =>
                  persist({
                    columns: board.columns.map((c) => (c.id === column.id ? { ...c, color } : c)),
                  })
                }
                onTitleChange={(title) =>
                  persist({
                    columns: board.columns.map((c) => (c.id === column.id ? { ...c, title } : c)),
                  })
                }
                canDelete={board.columns.length > 1}
              />
            ))}
          </div>
        </SortableContext>

        <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2, 0, 0, 1)" }}>
          {activeCard ? <CardFace text={activeCard.text} isDragging /> : null}
          {activeColumn ? (
            <div
              className="flex h-[min(70vh,640px)] w-72 flex-col overflow-hidden rounded-2xl border border-border border-t-4 bg-card/95 shadow-2xl backdrop-blur"
              style={{
                borderTopColor: colorMeta[activeColumn.color]?.accent ?? "#64748b",
                backgroundColor: colorMeta[activeColumn.color]?.soft,
              }}
            >
              <div className="border-b border-border px-3 py-3">
                <p className="text-sm font-semibold">{activeColumn.title}</p>
                <p className="text-xs text-muted-foreground">{activeColumn.cards.length} cards</p>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {columnDialogOpen ? (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close dialog"
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setColumnDialogOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-column-title"
            className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl"
          >
            <h2 id="new-column-title" className="text-lg font-semibold text-foreground">
              Add column
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Name your column and pick a color.
            </p>

            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="column-name" className="text-sm font-medium">
                  Column name
                </label>
                <Input
                  id="column-name"
                  autoFocus
                  value={newColumnTitle}
                  onChange={(e) => setNewColumnTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") confirmAddColumn();
                    if (e.key === "Escape") setColumnDialogOpen(false);
                  }}
                  placeholder="e.g. Backlog"
                />
              </div>

              <div className="space-y-1.5">
                <p className="text-sm font-medium">Color</p>
                <div className="flex flex-wrap gap-2">
                  {COLUMN_COLORS.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      title={color.label}
                      onClick={() => setNewColumnColor(color.id)}
                      className={cn(
                        "size-7 rounded-full border border-black/10 transition hover:scale-110",
                        newColumnColor === color.id &&
                          "ring-2 ring-offset-2 ring-offset-card ring-foreground/50",
                      )}
                      style={{ backgroundColor: color.swatch }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setColumnDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={confirmAddColumn} disabled={!newColumnTitle.trim()}>
                <Plus className="size-3.5" />
                Add column
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </ToolLayout>
  );
}
