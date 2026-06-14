import Link from "next/link";
import type { ToolSeoContent } from "@/lib/seo/tool-content";
import { toolMap } from "@/features/tools/registry";
import { Container } from "@/components/layout/site-header";

type ToolSeoSectionsProps = {
  content: ToolSeoContent;
  toolName: string;
};

export function ToolSeoSections({ content, toolName }: ToolSeoSectionsProps) {
  return (
    <Container className="border-t border-border py-12">
      <article className="mx-auto max-w-3xl space-y-10 text-sm leading-relaxed text-text-secondary">
        <section>
          <h2 className="text-lg font-semibold text-text-primary">{content.whatIsHeading}</h2>
          <p className="mt-2">{content.whatIs}</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-text-primary">{content.howToHeading}</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5">
            {content.howToUse.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-text-primary">Why use {toolName}?</h2>
          <p className="mt-2">{content.whyUse}</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-text-primary">Example</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-text-muted">
                Input
              </p>
              <pre className="overflow-x-auto rounded-lg border border-border bg-bg-secondary p-3 font-mono text-xs text-text-primary">
                {content.exampleInput}
              </pre>
            </div>
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-text-muted">
                Output
              </p>
              <pre className="overflow-x-auto rounded-lg border border-border bg-bg-secondary p-3 font-mono text-xs text-text-primary">
                {content.exampleOutput}
              </pre>
            </div>
          </div>
        </section>

        {content.commonErrors && content.commonErrors.length > 0 ? (
          <section>
            <h2 className="text-lg font-semibold text-text-primary">Common errors</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {content.commonErrors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <section>
          <h2 className="text-lg font-semibold text-text-primary">FAQs</h2>
          <dl className="mt-3 space-y-4">
            {content.faqs.map((faq) => (
              <div key={faq.question}>
                <dt className="font-medium text-text-primary">{faq.question}</dt>
                <dd className="mt-1">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>
    </Container>
  );
}

type RelatedToolsProps = {
  slugs: string[];
  currentSlug: string;
};

export function RelatedTools({ slugs, currentSlug }: RelatedToolsProps) {
  const related = slugs
    .filter((slug) => slug !== currentSlug)
    .map((slug) => toolMap[slug])
    .filter(Boolean);

  if (related.length === 0) return null;

  return (
    <Container className="border-t border-border pb-12 pt-8">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-muted">
          Also try
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {related.map((tool) => (
            <li key={tool.id}>
              {tool.status === "available" ? (
                <Link
                  href={`/tools/${tool.slug}`}
                  className="inline-flex rounded-lg border border-border bg-bg-secondary px-3 py-1.5 text-sm text-text-secondary transition-colors hover:border-accent/40 hover:text-accent"
                >
                  {tool.name}
                </Link>
              ) : (
                <span className="inline-flex rounded-lg border border-border bg-bg-secondary px-3 py-1.5 text-sm text-text-muted">
                  {tool.name}
                  <span className="ml-1.5 text-[10px] uppercase">soon</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}
