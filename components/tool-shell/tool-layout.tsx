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
    <div className={cn("flex min-h-[calc(100vh-3.5rem)] flex-col bg-gradient-to-b from-background to-[#0b0f14]", className)}>
      <div className="flex flex-1 flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        {toolbar}
        {actionBar}
        <div className="min-h-0 flex-1">{children}</div>
        {statusBar}
        {footer}
      </div>
    </div>
  );
}
