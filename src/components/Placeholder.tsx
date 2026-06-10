/**
 * Temporary "coming soon" panel used by Phase 1 route stubs. Makes it obvious
 * in the UI that a feature is scaffolded but not yet wired to data. Remove the
 * usages as each feature gets implemented.
 */

export function Placeholder({ feature }: { feature: string }) {
  return (
    <div className="mt-8 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center dark:border-zinc-700 dark:bg-zinc-900">
      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {feature} — coming soon
      </p>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
        This route is scaffolded. Data integration arrives in a later phase.
      </p>
    </div>
  );
}
