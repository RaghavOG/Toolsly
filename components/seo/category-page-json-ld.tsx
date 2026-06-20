import type { ToolCategory } from "@/features/tools/types";
import type { ToolDefinition } from "@/features/tools/types";
import type { CategorySeoConfig } from "@/lib/seo/category-seo";
import {
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
} from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/json-ld";

type CategoryPageJsonLdProps = {
  category: ToolCategory;
  tools: ToolDefinition[];
  seo: CategorySeoConfig;
};

export function CategoryPageJsonLd({ category, tools, seo }: CategoryPageJsonLdProps) {
  const path = `/tools/category/${category.id}`;

  return (
    <>
      <JsonLd
        data={buildCollectionPageSchema(
          `${category.name} Tools Online`,
          seo.metaDescription,
          path,
          tools,
        )}
      />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools" },
          { name: category.name, path },
        ])}
      />
    </>
  );
}
