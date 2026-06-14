import { Container } from "@/components/layout/site-shell";

export default function Loading() {
  return (
    <Container className="py-20">
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-4 w-full max-w-xl rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-8 h-64 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
      </div>
    </Container>
  );
}
