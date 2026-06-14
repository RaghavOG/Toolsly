"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Braces,
  Clock3,
  Home,
  LayoutGrid,
  Star,
  Wrench,
} from "lucide-react";
import { availableTools, toolCategories } from "@/features/tools/registry";
import { useFavorites, useRecents } from "@/features/tools/hooks/use-tool-preferences";
import { ScrollArea } from "@/components/ui/scroll-area";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/tools", label: "All Tools", icon: LayoutGrid },
] as const;

export function AppSidebar() {
  const pathname = usePathname();
  const { slugs: favorites } = useFavorites();
  const { slugs: recents } = useRecents();

  const favoriteTools = favorites
    .map((slug) => availableTools.find((tool) => tool.slug === slug))
    .filter(Boolean);

  const recentTools = recents
    .map((slug) => availableTools.find((tool) => tool.slug === slug))
    .filter(Boolean)
    .slice(0, 5);

  return (
    <aside className="hidden w-60 shrink-0 border-r border-border bg-[#0b0f14] lg:flex lg:flex-col">
      <div className="flex h-14 items-center gap-2.5 border-b border-border px-4">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
          T
        </span>
        <span className="font-semibold tracking-tight text-foreground">{siteConfig.name}</span>
      </div>

      <ScrollArea className="flex-1">
        <nav className="space-y-6 p-3">
          <div className="space-y-0.5">
            {navItems.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors duration-150",
                    active
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          {favoriteTools.length > 0 ? (
            <SidebarSection title="Favorites" icon={Star}>
              {favoriteTools.map((tool) => (
                <SidebarToolLink key={tool!.slug} slug={tool!.slug} label={tool!.name} active={pathname === `/tools/${tool!.slug}`} />
              ))}
            </SidebarSection>
          ) : null}

          {recentTools.length > 0 ? (
            <SidebarSection title="Recent" icon={Clock3}>
              {recentTools.map((tool) => (
                <SidebarToolLink key={tool!.slug} slug={tool!.slug} label={tool!.name} active={pathname === `/tools/${tool!.slug}`} />
              ))}
            </SidebarSection>
          ) : null}

          <SidebarSection title="Categories" icon={Wrench}>
            {toolCategories.map((category) => {
              const tools = availableTools.filter((tool) => tool.category === category.id);
              if (tools.length === 0) return null;
              return (
                <div key={category.id} className="space-y-0.5">
                  <p className="px-3 py-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    {category.name}
                  </p>
                  {tools.map((tool) => (
                    <SidebarToolLink
                      key={tool.slug}
                      slug={tool.slug}
                      label={tool.name}
                      active={pathname === `/tools/${tool.slug}`}
                    />
                  ))}
                </div>
              );
            })}
          </SidebarSection>
        </nav>
      </ScrollArea>

      <div className="border-t border-border p-3">
        <div className="rounded-xl border border-border bg-[#111827] p-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
            <Braces className="size-4 text-primary" />
            Install Toolsly
          </div>
          <p className="mb-3 text-xs text-muted-foreground">Pin Toolsly for offline access and faster launches.</p>
          <button
            type="button"
            className="w-full rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Install App
          </button>
        </div>
      </div>
    </aside>
  );
}

function SidebarSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-3 py-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        <Icon className="size-3.5" />
        {title}
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function SidebarToolLink({
  slug,
  label,
  active,
}: {
  slug: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={`/tools/${slug}`}
      className={cn(
        "block truncate rounded-lg px-3 py-1.5 text-sm transition-colors duration-150",
        active
          ? "bg-primary/15 text-primary"
          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
      )}
    >
      {label}
    </Link>
  );
}
