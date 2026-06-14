"use client";

import Link from "next/link";
import { SmartInput } from "@/components/intelligence/smart-input";
import { SearchTrigger } from "@/components/layout/search-trigger";
import { Container } from "@/components/layout/site-header";
import { RecentFavoritesSection } from "@/components/home/recent-favorites";
import { UsageInsights } from "@/components/home/usage-insights";
import { PopularToolGrid } from "@/components/tools/popular-tool-grid";
import { toolCategories, tools } from "@/features/tools/registry";
import type { ToolDefinition } from "@/features/tools/types";
import { useShortcutLabel } from "@/lib/hooks/use-platform-shortcut";

type HomeDashboardProps = {
  popularTools: ToolDefinition[];
};

function CategoryFallback() {
  return (
    <section className="border-t border-border py-10">
      <Container>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-text-primary">Categories</h2>
          <p className="mt-1 text-sm text-text-muted">Fallback — paste or search is faster.</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {toolCategories.map((category) => {
            const count = tools.filter((tool) => tool.category === category.id).length;
            if (count === 0) return null;
            return (
              <Link
                key={category.id}
                href={`/tools#${category.id}`}
                className="flex items-center justify-between rounded-lg border border-border bg-bg-secondary px-4 py-3 text-sm transition-colors hover:border-accent/30 hover:bg-bg-tertiary"
              >
                <span className="font-medium text-text-primary">{category.name}</span>
                <span className="text-text-muted">{count}</span>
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
      {/* Access + Intelligence layer */}
      <section className="border-b border-border">
        <Container className="py-8 sm:py-10">
          <div className="mx-auto max-w-2xl">
            <div className="mb-5 text-center">
              <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
                Paste.{" "}
                <span className="text-accent">We route you.</span>
              </h1>
              <p className="mt-2 text-sm text-text-secondary">
                No tool selection — drop JSON, JWT, URL, or Base64 and go.
              </p>
            </div>

            <SmartInput variant="hero" />

            <div className="mt-4 flex justify-center">
              <div className="w-full max-w-sm">
                <p className="mb-2 text-center text-xs text-text-muted">or search by name</p>
                <SearchTrigger variant="header" className="max-w-none" />
              </div>
            </div>
            <ShortcutHint />
          </div>
        </Container>
      </section>

      {/* Retention + Access: Top 8 without scroll */}
      <section>
        <Container className="py-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
              Popular tools
            </h2>
            <span className="text-xs text-text-muted">Top 8</span>
          </div>
          <PopularToolGrid tools={popularTools} />
        </Container>
      </section>

      {/* Retention layer */}
      <section>
        <Container className="pb-6">
          <div className="grid gap-3 lg:grid-cols-3">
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
    <p className="mt-3 text-center text-xs text-text-muted">
      <kbd className="rounded border border-border bg-bg-secondary px-1.5 py-0.5 font-mono">/</kbd>{" "}
      or <ShortcutKbd /> to search · paste anywhere on this page
    </p>
  );
}

function ShortcutKbd() {
  const shortcut = useShortcutLabel();
  return (
    <kbd className="rounded border border-border bg-bg-secondary px-1.5 py-0.5 font-mono">
      {shortcut}
    </kbd>
  );
}
