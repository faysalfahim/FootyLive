/**
 * Heading-less placeholder matching PageHeader's size, used in route loading.tsx
 * files. It deliberately renders NO <h1> — the real <h1> belongs to the page
 * that streams in, so there's never a duplicate heading in the markup.
 */

export function PageHeaderSkeleton() {
  return (
    <div className="border-b border-zinc-200 pb-6 dark:border-zinc-800" aria-hidden>
      <div className="h-8 w-56 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
    </div>
  );
}
