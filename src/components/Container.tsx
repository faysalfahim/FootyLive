/**
 * Layout primitive that constrains content width and applies consistent
 * horizontal padding. Used by the header, footer and page content so spacing
 * stays uniform across the site.
 */

import { cn } from "@/lib/utils";

export function Container({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>
  );
}
