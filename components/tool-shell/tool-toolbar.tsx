"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { FavoriteButton } from "@/components/tools/favorite-button";
import { cn } from "@/lib/utils";

type ToolToolbarProps = {
  icon: ReactNode;
  title: string;
  description?: string;
  breadcrumb?: { label: string; href?: string }[];
  slug: string;
  actions?: ReactNode;
  className?: string;
};

export function ToolToolbar({
  icon,
  title,
  description,
  breadcrumb,
  slug,
  actions,
  className,
}: ToolToolbarProps) {
  return (
    <header className={cn("space-y-3 border-b border-border pb-4", className)}>
      {breadcrumb?.length ? (
        <nav className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
          {breadcrumb.map((item, index) => (
            <span key={`${item.label}-${index}`} className="flex items-center gap-1">
              {index > 0 ? <span className="opacity-40">/</span> : null}
              {item.href ? (
                <Link href={item.href} className="transition-colors hover:text-foreground">
                  {item.label}
                </Link>
              ) : (
                <span>{item.label}</span>
              )}
            </span>
          ))}
        </nav>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
            {icon}
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold tracking-tight text-foreground">{title}</h1>
            {description ? (
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {actions}
          <FavoriteButton slug={slug} size="sm" />
        </div>
      </div>
    </header>
  );
}
