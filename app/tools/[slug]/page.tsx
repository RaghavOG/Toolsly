import { notFound } from "next/navigation";
import { ToolPageShell } from "@/components/tool-shell/tool-page-shell";
import { ToolRecentTracker } from "@/components/tools/tool-recent-tracker";
import { RelatedTools, ToolSeoSections } from "@/components/seo/tool-seo-sections";
import { ToolPageJsonLd } from "@/components/seo/tool-page-json-ld";
import { ToolWorkspaceLazy } from "@/features/tools/components/tool-workspace-lazy";
import { availableTools, getToolBySlug } from "@/features/tools/registry";
import { getToolSeo } from "@/features/tools/registry/seo";
import { createToolMetadata } from "@/lib/seo/metadata";
import { buildToolSeoContent } from "@/lib/seo/tool-content";

type ToolPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return availableTools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || tool.status !== "available") return {};
  return createToolMetadata(tool);
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool || tool.status !== "available") {
    notFound();
  }

  const seoContent = buildToolSeoContent(tool);
  const seoMeta = getToolSeo(tool.slug);

  return (
    <>
      <ToolPageJsonLd tool={tool} seo={seoContent} />
      <ToolRecentTracker slug={slug} />
      <ToolPageShell tool={tool} seoTitle={seoMeta?.primaryKeyword} variant={slug === "json-formatter" ? "workspace" : "default"}>
        <ToolWorkspaceLazy tool={tool} />
      </ToolPageShell>
      <ToolSeoSections content={seoContent} toolName={tool.name} />
      <RelatedTools slugs={seoContent.relatedSlugs} currentSlug={slug} />
    </>
  );
}
