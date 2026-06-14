import Link from "next/link";
import { Container } from "@/components/layout/site-header";
import { siteConfig } from "@/lib/config/site";

export { Container, SiteHeader } from "@/components/layout/site-header";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-bg-secondary py-10">
      <Container className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-text-secondary">
            © {new Date().getFullYear()} {siteConfig.name}. All processing runs locally in your
            browser.
          </p>
          <p className="text-xs text-text-muted">
            Built by{" "}
            <Link
              href={siteConfig.links.authorGithub}
              className="underline-offset-2 hover:text-foreground hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {siteConfig.author.name}
            </Link>
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <p className="text-sm text-text-muted">Private by design · No uploads · No accounts</p>
          <div className="flex gap-3 text-xs text-text-muted">
            <Link
              href={siteConfig.links.github}
              className="hover:text-foreground"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </Link>
            <Link
              href={siteConfig.links.linkedin}
              className="hover:text-foreground"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
