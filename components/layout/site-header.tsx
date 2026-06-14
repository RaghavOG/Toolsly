"use client";

import Link from "next/link";
import { useCommandPalette } from "@/components/command-palette/command-palette-provider";
import { SearchTrigger } from "@/components/layout/search-trigger";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AiSettingsButton } from "@/components/settings/ai-settings-dialog";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils/cn";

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

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg-primary/85 backdrop-blur-md">
      <Container className="flex h-14 items-center gap-3">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 font-semibold tracking-tight text-text-primary"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-sm font-bold text-white">
            T
          </span>
          <span className="hidden sm:inline">{siteConfig.name}</span>
        </Link>

        <div className="hidden flex-1 justify-center md:flex">
          <SearchTrigger variant="header" />
        </div>

        <nav className="ml-auto flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            aria-label="Search tools"
            onClick={() => setOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary md:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <Link
            href="/tools"
            className="rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary"
          >
            All
          </Link>
          <AiSettingsButton />
          <ThemeToggle />
        </nav>
      </Container>
    </header>
  );
}
