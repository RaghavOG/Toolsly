"use client";

import { usePathname } from "next/navigation";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SiteFooter } from "@/components/layout/site-shell";
import { SiteHeader } from "@/components/layout/site-header";
import { useSidebarStore } from "@/lib/stores/sidebar-store";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const mobileOpen = useSidebarStore((s) => s.mobileOpen);
  const setMobileOpen = useSidebarStore((s) => s.setMobileOpen);
  const isWorkspaceTool = pathname?.startsWith("/tools/") && pathname !== "/tools";

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar — fixed to viewport, scrolls internally */}
      <div className="sticky top-0 hidden h-svh shrink-0 lg:block">
        <AppSidebar />
      </div>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu overlay"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 h-svh shadow-2xl">
            <AppSidebar mobile />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <SiteHeader />
        <main className={cn("flex-1", isWorkspaceTool && "min-h-0")}>{children}</main>
        {!isWorkspaceTool ? <SiteFooter /> : null}
      </div>
    </div>
  );
}
