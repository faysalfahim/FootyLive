/**
 * Team crest in a fixed-size box so rows never shift while images load
 * (zero CLS). Falls back to a neutral circle when the vendor has no logo.
 *
 * Uses next/image: lazy-loads by default (good for below-the-fold rows), serves
 * AVIF/WebP, and reserves exact space via width/height. The set of unique crest
 * URLs is small and highly repeated, so optimization stays within Hobby limits
 * (api-sports' host is allow-listed in next.config.ts).
 *
 * `alt` defaults to "" (decorative — the team name is usually shown beside it);
 * pass a descriptive value (e.g. "Arsenal crest") where the crest carries
 * meaning on its own, which also helps Google Images.
 */

import Image from "next/image";
import { cn } from "@/lib/utils";

export function Crest({
  src,
  alt = "",
  size = 24,
  className,
}: {
  src: string | null;
  alt?: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center overflow-hidden", className)}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          width={size}
          height={size}
          className="h-full w-full object-contain"
        />
      ) : (
        <span
          aria-hidden
          className="block h-full w-full rounded-full bg-zinc-200 dark:bg-zinc-700"
        />
      )}
    </span>
  );
}
