"use client";

import Link from "next/link";
import { ArrowUpRight, Zap } from "lucide-react";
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
