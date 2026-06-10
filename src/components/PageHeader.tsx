/**
 * Consistent page title block (h1 + optional description) used at the top of
 * each route. Centralizing this keeps heading hierarchy and spacing uniform,
 * which matters for both design consistency and SEO (one clear <h1> per page).
 */

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="border-b border-zinc-200 pb-6 dark:border-zinc-800">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
        {title}
      </h1>
      {description && (
        <p className="mt-2 max-w-2xl text-zinc-600 dark:text-zinc-400">{description}</p>
      )}
    </div>
  );
}
