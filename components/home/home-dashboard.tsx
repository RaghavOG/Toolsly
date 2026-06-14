"use client";

import Link from "next/link";
import { SmartInput } from "@/components/intelligence/smart-input";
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
    <section className="border-t border-border">
      <Container className="py-8">
        <h2 className="text-sm font-medium text-foreground">Browse by category</h2>
        <p className="mt-1 text-sm text-muted-foreground">Or paste above — routing is faster.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {toolCategories.map((category) => {
            const count = tools.filter((tool) => tool.category === category.id).length;
            if (count === 0) return null;
            return (
              <Link
                key={category.id}
                href={`/tools#${category.id}`}
                className="flex items-center justify-between rounded-md border border-border bg-card px-4 py-3 text-sm transition-colors hover:bg-muted/40"
              >
                <span className="font-medium text-foreground">{category.name}</span>
                <span className="font-mono text-xs text-muted-foreground">{count}</span>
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
      <section className="border-b border-border">
        <Container className="py-10 sm:py-14">
          <div className="mx-auto max-w-2xl">
            <p className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Toolsly
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
              What are you working on?
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Paste JSON, a JWT, a URL, or plain text. We&apos;ll open the right tool.
            </p>

            <div className="mt-8">
              <SmartInput variant="hero" />
              <ShortcutHint />
            </div>
          </div>
        </Container>
      </section>

      <section>
        <Container className="py-8">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-sm font-medium text-foreground">Frequently used</h2>
            <Link href="/tools" className="text-xs text-muted-foreground transition-colors hover:text-foreground">
              View all
            </Link>
          </div>
          <PopularToolGrid tools={popularTools} />
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-8">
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
      <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px]">/</kbd>{" "}
      or <ShortcutKbd /> to search · files can be dropped anywhere
    </p>
  );
}

function ShortcutKbd() {
  const shortcut = useShortcutLabel();
  return (
    <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px]">
      {shortcut}
    </kbd>
  );
}
