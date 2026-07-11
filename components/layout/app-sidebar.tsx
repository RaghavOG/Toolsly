"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Clock3,
  Home,
  LayoutGrid,
  Pin,
  Star,
  X,
} from "lucide-react";
import { availableTools, toolCategories } from "@/features/tools/registry";
import { useFavorites, useRecents } from "@/features/tools/hooks/use-tool-preferences";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { categoryIcons, getToolIcon } from "@/lib/design/tool-icons";
import { useSidebarStore } from "@/lib/stores/sidebar-store";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/tools", label: "All Tools", icon: LayoutGrid },
] as const;

type AppSidebarProps = {
  mobile?: boolean;
};

export function AppSidebar({ mobile = false }: AppSidebarProps) {
  const pathname = usePathname();
  const collapsed = useSidebarStore((s) => s.collapsed);
  const setMobileOpen = useSidebarStore((s) => s.setMobileOpen);
  const isCollapsed = mobile ? false : collapsed;

  const { slugs: favorites, toggle, isFavorite } = useFavorites();
  const { slugs: recents } = useRecents();

  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(toolCategories.map((category) => [category.id, true])),
  );

  const favoriteTools = favorites
    .map((slug) => availableTools.find((tool) => tool.slug === slug))
    .filter(Boolean);

  const recentTools = recents
    .map((slug) => availableTools.find((tool) => tool.slug === slug))
    .filter(Boolean)
    .slice(0, 5);

  const categoryGroups = useMemo(
    () =>
      toolCategories
        .map((category) => ({
          ...category,
          tools: availableTools.filter((tool) => tool.category === category.id),
        }))
        .filter((group) => group.tools.length > 0),
    [],
  );

  const closeMobile = () => setMobileOpen(false);

  const toggleCategory = (id: string) => {
    setOpenCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside
      className={cn(
        "flex h-svh min-h-0 flex-col border-r border-sidebar-border bg-sidebar/90 backdrop-blur-xl transition-[width] duration-200 ease-out",
        mobile ? "w-64" : isCollapsed ? "w-[3.25rem]" : "w-64",
      )}
    >
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-sidebar-border",
          isCollapsed ? "justify-center px-2" : "gap-2.5 px-4",
        )}
      >
        <Link
          href="/"
          onClick={closeMobile}
          className={cn("flex items-center gap-2.5", isCollapsed && "justify-center")}
        >
          <BrandLogo size={28} withName={!isCollapsed} />
        </Link>
        {mobile ? (
          <button
            type="button"
            aria-label="Close menu"
            onClick={closeMobile}
            className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <nav className={cn("space-y-5", isCollapsed ? "p-2" : "p-3")}>
          <div className="space-y-0.5">
            {navItems.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <SidebarLink
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  active={active}
                  collapsed={isCollapsed}
                  onNavigate={closeMobile}
                >
                  <Icon className="size-4 shrink-0" />
                </SidebarLink>
              );
            })}
          </div>

          <SidebarSection
            title="Pinned"
            icon={Pin}
            collapsed={isCollapsed}
            hint={!favoriteTools.length && !isCollapsed ? "Star tools to pin them here" : undefined}
          >
            {favoriteTools.length > 0
              ? favoriteTools.map((tool) => (
                  <SidebarToolLink
                    key={tool!.slug}
                    slug={tool!.slug}
                    label={tool!.name}
                    active={pathname === `/tools/${tool!.slug}`}
                    collapsed={isCollapsed}
                    onNavigate={closeMobile}
                    pinned
                    onTogglePin={() => toggle(tool!.slug)}
                  />
                ))
              : null}
          </SidebarSection>

          {recentTools.length > 0 ? (
            <SidebarSection title="Recent" icon={Clock3} collapsed={isCollapsed}>
              {recentTools.map((tool) => (
                <SidebarToolLink
                  key={tool!.slug}
                  slug={tool!.slug}
                  label={tool!.name}
                  active={pathname === `/tools/${tool!.slug}`}
                  collapsed={isCollapsed}
                  onNavigate={closeMobile}
                  pinned={isFavorite(tool!.slug)}
                  onTogglePin={() => toggle(tool!.slug)}
                />
              ))}
            </SidebarSection>
          ) : null}

          {!isCollapsed ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-2">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Categories
                </p>
                <Link
                  href="/tools"
                  onClick={closeMobile}
                  className="text-[10px] text-accent hover:underline"
                >
                  View all
                </Link>
              </div>

              <div className="space-y-1.5">
                {categoryGroups.map((category) => {
                  const CatIcon = categoryIcons[category.id];
                  const open = openCategories[category.id] ?? true;
                  const categoryActive = pathname === `/tools/category/${category.id}`;

                  return (
                    <div
                      key={category.id}
                      className="overflow-hidden rounded-xl border border-border/70 bg-muted/20"
                    >
                      <div className="flex items-center gap-1 pr-1">
                        <button
                          type="button"
                          onClick={() => toggleCategory(category.id)}
                          className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2 text-left"
                        >
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent">
                            <CatIcon className="size-3.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-foreground">
                              {category.name}
                            </span>
                            <span className="block text-[10px] text-muted-foreground">
                              {category.tools.length} tools
                            </span>
                          </span>
                          <ChevronDown
                            className={cn(
                              "size-3.5 shrink-0 text-muted-foreground transition-transform",
                              open && "rotate-180",
                            )}
                          />
                        </button>
                        <Link
                          href={`/tools/category/${category.id}`}
                          onClick={closeMobile}
                          className={cn(
                            "rounded-md px-2 py-1 text-[10px] font-medium",
                            categoryActive
                              ? "bg-accent text-accent-foreground"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        >
                          Open
                        </Link>
                      </div>

                      {open ? (
                        <div className="space-y-0.5 border-t border-border/60 px-1.5 py-1.5">
                          {category.tools.map((tool) => (
                            <SidebarToolLink
                              key={tool.slug}
                              slug={tool.slug}
                              label={tool.name}
                              active={pathname === `/tools/${tool.slug}`}
                              collapsed={false}
                              onNavigate={closeMobile}
                              pinned={isFavorite(tool.slug)}
                              onTogglePin={() => toggle(tool.slug)}
                              dense
                            />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {categoryGroups.map((category) => {
                const CatIcon = categoryIcons[category.id];
                const active = pathname === `/tools/category/${category.id}`;
                const link = (
                  <Link
                    href={`/tools/category/${category.id}`}
                    onClick={closeMobile}
                    className={cn(
                      "flex items-center justify-center rounded-md p-2.5 transition-colors",
                      active
                        ? "bg-accent-soft text-accent"
                        : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                    )}
                  >
                    <CatIcon className="size-4" />
                  </Link>
                );
                return (
                  <Tooltip key={category.id}>
                    <TooltipTrigger render={link} />
                    <TooltipContent side="right">{category.name}</TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          )}
        </nav>
      </ScrollArea>
    </aside>
  );
}

function SidebarLink({
  href,
  label,
  active,
  collapsed,
  onNavigate,
  children,
}: {
  href: string;
  label: string;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
  children: React.ReactNode;
}) {
  const link = (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "relative flex items-center rounded-md text-sm transition-colors duration-150",
        collapsed ? "justify-center p-2.5" : "gap-2.5 px-3 py-2",
        active
          ? "nav-active pl-[10px]"
          : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
        collapsed && active && "pl-2.5",
      )}
    >
      {children}
      {!collapsed ? label : null}
    </Link>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

function SidebarSection({
  title,
  icon: Icon,
  collapsed,
  children,
  hint,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  collapsed: boolean;
  children: React.ReactNode;
  hint?: string;
}) {
  if (collapsed) return <div className="space-y-0.5">{children}</div>;

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        <Icon className="size-3.5" />
        {title}
      </div>
      <div className="space-y-0.5">{children}</div>
      {hint ? <p className="px-3 text-[11px] text-muted-foreground/80">{hint}</p> : null}
    </div>
  );
}

function SidebarToolLink({
  slug,
  label,
  active,
  collapsed,
  onNavigate,
  pinned,
  onTogglePin,
  dense = false,
}: {
  slug: string;
  label: string;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
  pinned?: boolean;
  onTogglePin?: () => void;
  dense?: boolean;
}) {
  const Icon = getToolIcon(slug);

  if (collapsed) {
    const collapsedLink = (
      <Link
        href={`/tools/${slug}`}
        onClick={onNavigate}
        className={cn(
          "relative flex items-center justify-center rounded-md p-2 text-sm transition-colors",
          active
            ? "nav-active text-foreground"
            : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
        )}
      >
        <Icon className={cn("size-3.5", active ? "text-accent" : "text-muted-foreground")} />
      </Link>
    );

    return (
      <Tooltip>
        <TooltipTrigger render={collapsedLink} />
        <TooltipContent side="right">{label}</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div
      className={cn(
        "group relative flex items-center rounded-md text-sm transition-colors duration-150",
        dense ? "gap-2 px-2 py-1.5" : "gap-2 px-2.5 py-1.5",
        active
          ? "nav-active font-medium text-foreground"
          : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
      )}
    >
      <Link
        href={`/tools/${slug}`}
        onClick={onNavigate}
        className="flex min-w-0 flex-1 items-center gap-2"
      >
        <Icon className={cn("size-3.5 shrink-0", active ? "text-accent" : "text-muted-foreground")} />
        <span className="truncate">{label}</span>
      </Link>
      {onTogglePin ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onTogglePin();
          }}
          className={cn(
            "shrink-0 rounded p-1 transition",
            pinned
              ? "text-amber-500 opacity-100"
              : "text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-foreground",
          )}
          aria-label={pinned ? `Unpin ${label}` : `Pin ${label}`}
          title={pinned ? "Unpin from sidebar" : "Pin to sidebar"}
        >
          {pinned ? <Star className="size-3 fill-current" /> : <Pin className="size-3" />}
        </button>
      ) : null}
    </div>
  );
}
