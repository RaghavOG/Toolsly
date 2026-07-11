import Link from "next/link";
import type { ToolDefinition } from "@/features/tools/types";
import { toolCategoryMap } from "@/features/tools/registry";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getToolIcon } from "@/lib/design/tool-icons";
import { cn } from "@/lib/utils";

type ToolCardProps = {
  tool: ToolDefinition;
  className?: string;
};

export function ToolCard({ tool, className }: ToolCardProps) {
  const category = toolCategoryMap[tool.category];
  const Icon = getToolIcon(tool.slug);

  return (
    <Link href={`/tools/${tool.slug}`} className={cn("group block", className)}>
      <Card className="tool-tile h-full rounded-2xl border-border bg-card/90 p-4 backdrop-blur-sm hover:border-accent/30 hover:bg-accent-soft/10">
        <CardHeader className="p-0">
          <div className="mb-3 flex items-start justify-between gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Icon className="size-5" />
            </span>
            <Badge variant="secondary">{category.name}</Badge>
          </div>
          <CardTitle className="font-heading tracking-tight transition-colors group-hover:text-accent">
            {tool.name}
          </CardTitle>
          <CardDescription className="leading-relaxed">{tool.description}</CardDescription>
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
