/**
 * Subtle "updated X ago" label that re-renders itself on a light timer so the
 * relative text stays current between polls. Renders nothing until the first
 * successful update (timestamp null) to avoid a hydration mismatch.
 */

"use client";

import { useEffect, useState } from "react";
import { formatTimeAgo } from "@/lib/utils";

export function TimeAgo({ timestamp }: { timestamp: number | null }) {
  const [, tick] = useState(0);

  useEffect(() => {
    if (timestamp === null) return;
    const id = setInterval(() => tick((n) => n + 1), 10_000);
    return () => clearInterval(id);
  }, [timestamp]);

  if (timestamp === null) return null;

  return (
    <span className="text-xs text-zinc-500 dark:text-zinc-400">
      Updated {formatTimeAgo(timestamp)}
    </span>
  );
}
