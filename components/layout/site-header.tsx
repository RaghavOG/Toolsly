"use client";

import Link from "next/link";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useCommandPalette } from "@/components/command-palette/command-palette-provider";
import { SearchTrigger } from "@/components/layout/search-trigger";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AiSettingsButton } from "@/components/settings/ai-settings-dialog";
import { siteConfig } from "@/lib/config/site";
import { useSidebarStore } from "@/lib/stores/sidebar-store";
import { cn } from "@/lib/utils";

export function Container({
  children,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "main";
}) {
  return (
    <Tag className={cn("w-full px-4 sm:px-6 lg:px-8", className)}>{children}</Tag>
  );
}

export function SiteHeader() {
  const { setOpen } = useCommandPalette();
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggleCollapsed = useSidebarStore((s) => s.toggleCollapsed);
  const setMobileOpen = useSidebarStore((s) => s.setMobileOpen);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <Container className="flex h-14 items-center gap-2 sm:gap-3">
        {/* Mobile menu */}
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMobileOpen(true)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        {/* Mobile logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-semibold tracking-tight text-foreground lg:hidden"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-accent/30 bg-accent-soft font-mono text-[11px] font-semibold text-accent">
            T
          </span>
          <span className="hidden sm:inline">{siteConfig.name}</span>
        </Link>

        {/* Desktop sidebar toggle */}
        <button
          type="button"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={toggleCollapsed}
          className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:inline-flex"
        >
          {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
        </button>

        <div className="flex min-w-0 flex-1 justify-center">
          <SearchTrigger variant="header" className="w-full max-w-xl" />
        </div>

        <nav className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label="Search tools"
            onClick={() => setOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <Link
            href="/tools"
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
          >
            All tools
          </Link>
          <AiSettingsButton />
          <ThemeToggle />
        </nav>
      </Container>
    </header>
  );
}
