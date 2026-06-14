"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock3, Home, LayoutGrid, Star, Wrench, X } from "lucide-react";
import { availableTools, toolCategories } from "@/features/tools/registry";
import { useFavorites, useRecents } from "@/features/tools/hooks/use-tool-preferences";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { siteConfig } from "@/lib/config/site";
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

  const { slugs: favorites } = useFavorites();
  const { slugs: recents } = useRecents();
  const recentSlugs = new Set(recents);

  const favoriteTools = favorites
    .map((slug) => availableTools.find((tool) => tool.slug === slug))
    .filter(Boolean);

  const recentTools = recents
    .map((slug) => availableTools.find((tool) => tool.slug === slug))
    .filter(Boolean)
    .slice(0, 5);

  const closeMobile = () => setMobileOpen(false);

  return (
    <aside
      className={cn(
        "flex h-svh min-h-0 flex-col border-r border-border bg-background transition-[width] duration-200 ease-out",
        mobile ? "w-60" : isCollapsed ? "w-[3.25rem]" : "w-60",
      )}
    >
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-border",
          isCollapsed ? "justify-center px-2" : "gap-2.5 px-4",
        )}
      >
        <Link
          href="/"
          onClick={closeMobile}
          className={cn("flex items-center gap-2.5", isCollapsed && "justify-center")}
        >
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-accent/30 bg-accent-soft font-mono text-[11px] font-semibold text-accent">
            T
          </span>
          {!isCollapsed ? (
            <span className="font-semibold tracking-tight text-foreground">{siteConfig.name}</span>
          ) : null}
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

          {favoriteTools.length > 0 ? (
            <SidebarSection title="Favorites" icon={Star} collapsed={isCollapsed}>
              {favoriteTools.map((tool) => (
                <SidebarToolLink
                  key={tool!.slug}
                  slug={tool!.slug}
                  label={tool!.name}
                  active={pathname === `/tools/${tool!.slug}`}
                  collapsed={isCollapsed}
                  onNavigate={closeMobile}
                />
              ))}
            </SidebarSection>
          ) : null}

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
                />
              ))}
            </SidebarSection>
          ) : null}

          {!isCollapsed ? (
            <SidebarSection title="Categories" icon={Wrench} collapsed={false}>
              {toolCategories.map((category) => {
                const tools = availableTools.filter((tool) => tool.category === category.id);
                if (tools.length === 0) return null;
                return (
                  <div key={category.id} className="space-y-0.5">
                    <div className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-medium tracking-widest text-muted-foreground uppercase">
                      {(() => {
                        const CatIcon = categoryIcons[category.id];
                        return <CatIcon className="size-3.5 text-accent" />;
                      })()}
                      {category.name}
                    </div>
                    {tools.map((tool) => (
                      <SidebarToolLink
                        key={tool.slug}
                        slug={tool.slug}
                        label={tool.name}
                        active={pathname === `/tools/${tool.slug}` && !recentSlugs.has(tool.slug)}
                        collapsed={false}
                        onNavigate={closeMobile}
                      />
                    ))}
                  </div>
                );
              })}
            </SidebarSection>
          ) : null}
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
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  collapsed: boolean;
  children: React.ReactNode;
}) {
  if (collapsed) return <div className="space-y-0.5">{children}</div>;

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-medium tracking-widest text-muted-foreground uppercase">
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
  collapsed,
  onNavigate,
}: {
  slug: string;
  label: string;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = getToolIcon(slug);

  const link = (
    <Link
      href={`/tools/${slug}`}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      className={cn(
        "relative flex items-center rounded-md text-sm transition-colors duration-150",
        collapsed ? "justify-center p-2" : "gap-2 truncate px-3 py-1.5",
        active
          ? "nav-active pl-[10px] font-medium text-foreground"
          : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
        collapsed && active && "pl-2",
      )}
    >
      <Icon className={cn("size-3.5 shrink-0", active ? "text-accent" : "text-muted-foreground")} />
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
