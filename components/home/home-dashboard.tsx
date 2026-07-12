"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Columns3, GripVertical, Zap } from "lucide-react";
import { HeroVisual } from "@/components/brand/hero-visual";
import { SmartInput } from "@/components/intelligence/smart-input";
import { Container } from "@/components/layout/site-header";
import { RecentFavoritesSection } from "@/components/home/recent-favorites";
import { UsageInsights } from "@/components/home/usage-insights";
import { PopularToolGrid } from "@/components/tools/popular-tool-grid";
import { toolCategories, tools } from "@/features/tools/registry";
import type { ToolDefinition } from "@/features/tools/types";
import { categoryIcons } from "@/lib/design/tool-icons";
import { useShortcutLabel } from "@/lib/hooks/use-platform-shortcut";

type HomeDashboardProps = {
  popularTools: ToolDefinition[];
};

function KanbanSpotlight() {
  return (
    <section className="border-t border-border">
      <Container className="py-10">
        <Link
          href="/tools/kanban-board"
          className="group relative block overflow-hidden rounded-3xl border border-border bg-card/80 p-6 shadow-sm transition hover:border-accent/40 hover:bg-accent-soft/10 sm:p-8"
        >
          <div className="pointer-events-none absolute inset-0 opacity-70">
            <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
            <div className="absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />
          </div>

          <div className="relative grid items-center gap-8 lg:grid-cols-2">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
                <Columns3 className="size-3.5" />
                New · Productivity
              </div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Local Kanban board
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                Drag cards and columns, color-code lanes, and keep your board private in this
                browser — no account, no cloud sync, no uploads.
              </p>
              <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-accent" />
                  Smooth drag-and-drop with live reordering
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-accent" />
                  Custom column colors and titles
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-accent" />
                  Saves automatically to localStorage
                </li>
              </ul>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent transition group-hover:gap-3">
                Open Kanban board
                <ArrowRight className="size-4" />
              </span>
            </div>

            <div className="flex gap-3 overflow-hidden" aria-hidden>
              {[
                { title: "To do", color: "#94a3b8", cards: ["Ship SEO", "Polish UI"] },
                { title: "Doing", color: "#2dd4bf", cards: ["Kanban board"] },
                { title: "Done", color: "#34d399", cards: ["Local checklist"] },
              ].map((column) => (
                <div
                  key={column.title}
                  className="min-w-0 flex-1 rounded-2xl border border-border bg-background/80 p-2.5 shadow-sm"
                  style={{ borderTopWidth: 3, borderTopColor: column.color }}
                >
                  <div className="mb-2 flex items-center gap-1.5 px-1">
                    <GripVertical className="size-3 text-muted-foreground/60" />
                    <p className="truncate text-xs font-semibold text-foreground">{column.title}</p>
                  </div>
                  <div className="space-y-1.5">
                    {column.cards.map((card) => (
                      <div
                        key={card}
                        className="rounded-lg border border-border bg-card px-2.5 py-2 text-[11px] text-muted-foreground"
                      >
                        {card}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Link>
      </Container>
    </section>
  );
}

function CategoryFallback() {
  return (
    <section className="border-t border-border">
      <Container className="py-10">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
              Browse by category
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Or paste above — routing is faster.
            </p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {toolCategories.map((category) => {
            const count = tools.filter((tool) => tool.category === category.id).length;
            if (count === 0) return null;
            const Icon = categoryIcons[category.id];
            return (
              <Link
                key={category.id}
                href={`/tools/category/${category.id}`}
                className="tool-tile group flex items-center gap-3 rounded-2xl border border-border bg-card/80 px-4 py-3.5 text-sm backdrop-blur-sm hover:border-accent/35 hover:bg-accent-soft/25"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-foreground">{category.name}</span>
                  <span className="block text-xs text-muted-foreground">{count} tools</span>
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export function HomeDashboard({ popularTools }: HomeDashboardProps) {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border hero-glow">
        <div className="pointer-events-none absolute inset-0 hero-grid opacity-50" />
        <Container className="relative py-12 sm:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs text-muted-foreground shadow-sm backdrop-blur-md">
                <Zap className="size-3.5 text-accent" />
                Local-first · No uploads
              </div>
              <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
                Free online
                <span className="block text-accent">developer tools</span>
              </h1>
              <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-muted-foreground">
                Paste JSON, a JWT, a URL, or plain text — Toolsly detects the format and opens the
                right tool instantly. Everything runs locally in your browser.
              </p>

              <div className="mt-8">
                <SmartInput variant="hero" />
                <ShortcutHint />
              </div>
            </div>
            <HeroVisual />
          </div>
        </Container>
      </section>

      <KanbanSpotlight />

      <section>
        <Container className="py-10">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
              Frequently used
            </h2>
            <Link
              href="/tools"
              className="text-xs font-medium text-accent transition-colors hover:text-accent-hover"
            >
              View all →
            </Link>
          </div>
          <PopularToolGrid tools={popularTools} />
        </Container>
      </section>

      <section className="border-t border-border bg-muted/20">
        <Container className="py-10">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <RecentFavoritesSection />
            </div>
            <UsageInsights />
          </div>
        </Container>
      </section>

      <CategoryFallback />
    </>
  );
}

function ShortcutHint() {
  return (
    <p className="mt-3 text-xs text-muted-foreground">
      <kbd className="rounded-md border border-border bg-muted/80 px-1.5 py-0.5 font-mono text-[11px]">
        /
      </kbd>{" "}
      or <ShortcutKbd /> to search · drop files anywhere
    </p>
  );
}

function ShortcutKbd() {
  const shortcut = useShortcutLabel();
  return (
    <kbd className="rounded-md border border-border bg-muted/80 px-1.5 py-0.5 font-mono text-[11px]">
      {shortcut}
    </kbd>
  );
}
