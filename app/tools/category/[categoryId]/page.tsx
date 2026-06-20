import Link from "next/link";
import { notFound } from "next/navigation";
import { ToolGrid } from "@/components/tools/tool-card";
import { CategoryPageJsonLd } from "@/components/seo/category-page-json-ld";
import { Container } from "@/components/layout/site-header";
import {
  getToolsByCategory,
  toolCategories,
  toolCategoryMap,
} from "@/features/tools/registry";
import type { ToolCategoryId } from "@/features/tools/types";
import { getCategorySeo } from "@/lib/seo/category-seo";
import { createCategoryMetadata } from "@/lib/seo/metadata";

type CategoryPageProps = {
  params: Promise<{ categoryId: string }>;
};

export function generateStaticParams() {
  return toolCategories.map((category) => ({ categoryId: category.id }));
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { categoryId } = await params;
  const category = toolCategoryMap[categoryId as ToolCategoryId];
  if (!category) return {};

  const tools = getToolsByCategory(category.id).filter((tool) => tool.status === "available");
  return createCategoryMetadata(category.name, category.description, category.id, tools.length);
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { categoryId } = await params;
  const category = toolCategoryMap[categoryId as ToolCategoryId];

  if (!category) {
    notFound();
  }

  const tools = getToolsByCategory(category.id).filter((tool) => tool.status === "available");
  const seo = getCategorySeo(category.id);

  return (
    <>
      <CategoryPageJsonLd category={category} tools={tools} seo={seo} />
      <Container as="section" className="py-10">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-text-secondary">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-accent">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/tools" className="hover:text-accent">
                Tools
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-text-primary">{category.name}</li>
          </ol>
        </nav>

        <div className="mb-10 max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
            {category.name} tools online
          </h1>
          <p className="mt-3 text-lg text-text-secondary">{seo.intro}</p>
          <p className="mt-2 text-sm text-text-muted">
            {tools.length} free tools — everything runs locally in your browser.
          </p>
        </div>

        <ToolGrid tools={tools} />

        <div className="mt-12 border-t border-border pt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-text-muted">
            Other categories
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {toolCategories
              .filter((item) => item.id !== category.id)
              .map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/tools/category/${item.id}`}
                    className="inline-flex rounded-lg border border-border bg-bg-secondary px-3 py-1.5 text-sm text-text-secondary transition-colors hover:border-accent/40 hover:text-accent"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </Container>
    </>
  );
}
