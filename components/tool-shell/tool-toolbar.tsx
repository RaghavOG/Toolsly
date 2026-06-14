"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { FavoriteButton } from "@/components/tools/favorite-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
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
    <div className={cn("space-y-4 border-b border-border pb-4", className)}>
      {breadcrumb?.length ? (
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          {breadcrumb.map((item, index) => (
            <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {index > 0 ? <span className="text-border">›</span> : null}
              {item.href ? (
                <Link href={item.href} className="transition-colors hover:text-foreground">
                  {item.label}
                </Link>
              ) : (
                <span className="text-foreground">{item.label}</span>
              )}
            </span>
          ))}
        </nav>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/20">
            {icon}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{title}</h1>
            {description ? (
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {actions}
          <FavoriteButton slug={slug} />
          <Button variant="outline" size="sm" className="hidden sm:inline-flex">
            <Star className="size-3.5" />
            Star
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
