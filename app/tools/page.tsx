import { ToolGrid } from "@/components/tools/tool-card";
import { Container } from "@/components/layout/site-header";
import { availableTools, toolCategories } from "@/features/tools/registry";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Developer Tools Online (Free & Private)",
  description:
    "Browse free browser-local developer tools — JSON formatter, Base64, JWT decoder, UUID generator, and more. No uploads, no sign-up.",
  path: "/tools",
  keywords: [
    "developer tools online",
    "free dev utilities",
    "browser tools",
    "local-first tools",
  ],
});

export default function ToolsIndexPage() {
  return (
    <Container as="section" className="py-10">
      <div className="mb-10 max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
          Developer tools online
        </h1>
        <p className="mt-3 text-lg text-text-secondary">
          {availableTools.length} free utilities — everything runs locally in your browser.
        </p>
      </div>

      <div className="space-y-12">
        {toolCategories.map((category) => {
          const categoryTools = availableTools.filter((tool) => tool.category === category.id);
          if (categoryTools.length === 0) return null;

          return (
            <section key={category.id} id={category.id}>
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-text-primary">{category.name}</h2>
                <p className="text-sm text-text-secondary">{category.description}</p>
              </div>
              <ToolGrid tools={categoryTools} />
            </section>
          );
        })}
      </div>
    </Container>
  );
}
