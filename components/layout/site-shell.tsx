import { Container } from "@/components/layout/site-header";
import { siteConfig } from "@/lib/config/site";

export { Container, SiteHeader } from "@/components/layout/site-header";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-bg-secondary py-10">
      <Container className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-text-secondary">
          © {new Date().getFullYear()} {siteConfig.name}. All processing runs locally in your
          browser.
        </p>
        <p className="text-sm text-text-muted">Private by design · No uploads · No accounts</p>
      </Container>
    </footer>
  );
}
