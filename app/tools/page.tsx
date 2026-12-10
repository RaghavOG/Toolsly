import { ToolGrid } from "@/components/tools/tool-card";
import { ToolsIndexJsonLd } from "@/components/seo/tools-index-json-ld";
import { Container } from "@/components/layout/site-header";
import Link from "next/link";
import { availableTools, toolCategories } from "@/features/tools/registry";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "All Developer Tools Online (Free & Private)",
  description:
    "Browse 70+ free browser-local developer tools on toolsly.raghavsingla.tech — JSON formatter, Base64, JWT decoder, UUID generator, hash tools, and more. No uploads, no sign-up.",
  path: "/tools",
  keywords: [
    "toolsly.raghavsingla.tech",
    "developer tools online",
    "free dev utilities",
    "browser tools",
    "local-first tools",
    "online json formatter",
    "free developer utilities",
  ],
});

export default function ToolsIndexPage() {
  return (
    <>
      <ToolsIndexJsonLd />
      <Container as="section" className="py-10">
        <div className="mb-10 max-w-3xl">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Free online developer tools
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {availableTools.length} free utilities — everything runs locally in your browser. No
            uploads, no accounts, no tracking of your input.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {toolCategories.map((category) => (
              <Link
                key={category.id}
                href={`/tools/category/${category.id}`}
                className="inline-flex rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:border-accent/40 hover:text-accent"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-12">
          {toolCategories.map((category) => {
            const categoryTools = availableTools.filter((tool) => tool.category === category.id);
            if (categoryTools.length === 0) return null;

            return (
              <section key={category.id} id={category.id}>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-text-primary">{category.name}</h2>
                    <p className="text-sm text-text-secondary">{category.description}</p>
                  </div>
                  <Link
                    href={`/tools/category/${category.id}`}
                    className="text-xs text-accent transition-colors hover:text-accent-hover"
                  >
                    View all {category.name.toLowerCase()} tools →
                  </Link>
                </div>
                <ToolGrid tools={categoryTools} />
              </section>
            );
          })}
        </div>
      </Container>
    </>
  );
}
