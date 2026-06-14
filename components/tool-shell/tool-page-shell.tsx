import type { ToolDefinition } from "@/features/tools/types";
import { toolCategoryMap } from "@/features/tools/registry";
import { FavoriteButton } from "@/components/tools/favorite-button";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/layout/site-header";
import { cn } from "@/lib/utils/cn";

type ToolPageShellProps = {
  tool: ToolDefinition;
  children: React.ReactNode;
  className?: string;
  seoTitle?: string;
  variant?: "default" | "workspace";
};

export function ToolPageShell({
  tool,
  children,
  className,
  seoTitle,
  variant = "default",
}: ToolPageShellProps) {
  if (variant === "workspace") {
    return <div className={className}>{children}</div>;
  }
  const category = toolCategoryMap[tool.category];
  const heading = seoTitle
    ? `${tool.name} — ${seoTitle}`
    : tool.name;

  return (
    <Container as="section" className={cn("py-8 sm:py-10", className)}>
      <div className="mb-6 max-w-3xl">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge>{category.name}</Badge>
          {tool.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} className="bg-transparent">
              {tag}
            </Badge>
          ))}
        </div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              {heading}
            </h1>
            <p className="mt-2 text-base text-text-secondary">{tool.description}</p>
          </div>
          <FavoriteButton slug={tool.slug} />
        </div>
      </div>
      <div className="rounded-xl border border-border bg-bg-secondary p-4 sm:p-6">{children}</div>
    </Container>
  );
}
