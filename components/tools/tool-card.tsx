import Link from "next/link";
import type { ToolDefinition, ToolCategoryId } from "@/features/tools/types";
import { toolCategoryMap } from "@/features/tools/registry";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

const categoryIcons: Record<ToolCategoryId, string> = {
  developer: "{ }",
  encoding: "01",
  text: "Aa",
  security: "**",
  productivity: ">>",
};

type ToolCardProps = {
  tool: ToolDefinition;
  className?: string;
};

export function ToolCard({ tool, className }: ToolCardProps) {
  const category = toolCategoryMap[tool.category];

  return (
    <Link href={`/tools/${tool.slug}`} className={cn("group block", className)}>
      <Card
        className={cn(
          "h-full p-4 transition-all duration-200",
          "hover:scale-[1.02] hover:border-accent/40 hover:shadow-md hover:shadow-accent/5",
        )}
      >
        <CardHeader className="p-0">
          <div className="mb-3 flex items-start justify-between gap-3">
            <span
              className={cn(
                "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                "bg-accent-soft font-mono text-sm font-medium text-accent",
              )}
            >
              {categoryIcons[tool.category]}
            </span>
            <Badge variant="secondary">{category.name}</Badge>
          </div>
          <CardTitle className="transition-colors group-hover:text-accent">
            {tool.name}
          </CardTitle>
          <CardDescription>{tool.description}</CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}

type ToolGridProps = {
  tools: ToolDefinition[];
  className?: string;
};

export function ToolGrid({ tools, className }: ToolGridProps) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {tools.map((tool) => (
        <ToolCard key={tool.id} tool={tool} />
      ))}
    </div>
  );
}
