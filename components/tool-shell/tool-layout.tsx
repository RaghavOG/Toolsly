"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ToolLayoutProps = {
  toolbar: ReactNode;
  actionBar?: ReactNode;
  children: ReactNode;
  statusBar?: ReactNode;
  footer?: ReactNode;
  className?: string;
};

export function ToolLayout({ toolbar, actionBar, children, statusBar, footer, className }: ToolLayoutProps) {
  return (
    <div className={cn("flex min-h-[calc(100vh-3.5rem)] flex-col overflow-x-hidden bg-background", className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-3 px-3 py-3 sm:px-5 lg:px-6">
        {toolbar}
        {actionBar}
        <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden">{children}</div>
        {statusBar}
        {footer}
      </div>
    </div>
  );
}
