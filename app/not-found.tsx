import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata(
  "Page not found",
  "The page you are looking for does not exist or may have been moved.",
);

export default function NotFound() {
  return (
    <Container className="flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-medium text-zinc-500">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-3 max-w-md text-zinc-600 dark:text-zinc-400">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/">
          <Button>Go home</Button>
        </Link>
        <Link href="/tools">
          <Button variant="outline">Browse tools</Button>
        </Link>
      </div>
    </Container>
  );
}
