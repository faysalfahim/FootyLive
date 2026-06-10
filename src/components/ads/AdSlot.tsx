/**
 * The ONE place ad markup lives. Renders a fixed-size, CLS-safe container and
 * — when AdSense is configured — the <ins class="adsbygoogle"> unit, pushing it
 * once on mount.
 *
 * CLS: the wrapper reserves fixed dimensions (per AD_FORMATS) with
 * overflow-hidden, so an ad can never shift surrounding content.
 *
 * Network swap: to move to Ezoic / Media.net, change only this file + AdsScript.
 * Every placement (`<AdSlot format=… slotId=… />`) stays the same.
 */

"use client";

import { useEffect, useRef } from "react";
import { adsenseClientId, AD_FORMATS, type AdFormat } from "@/config/ads";
import { getStoredConsent } from "@/lib/consent";
import { cn } from "@/lib/utils";

type AdsByGoogle = Array<Record<string, unknown>> & { requestNonPersonalizedAds?: number };
declare global {
  interface Window {
    adsbygoogle?: AdsByGoogle;
  }
}

export function AdSlot({
  slotId,
  format,
  className,
}: {
  /** AdSense ad-unit slot id (from config/ads adSlots). */
  slotId?: string;
  format: AdFormat;
  className?: string;
}) {
  const spec = AD_FORMATS[format];
  const insRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);
  const enabled = Boolean(adsenseClientId && slotId);

  useEffect(() => {
    if (!enabled || pushed.current) return;
    const ins = insRef.current;
    // Skip if AdSense already processed this element (StrictMode double-mount,
    // or a remount over the same DOM node).
    if (!ins || ins.getAttribute("data-adsbygoogle-status")) {
      pushed.current = true;
      return;
    }
    try {
      const ads = (window.adsbygoogle = window.adsbygoogle || []);
      // Until the user accepts, request non-personalized ads (GDPR baseline).
      if (getStoredConsent() !== "accepted") ads.requestNonPersonalizedAds = 1;
      ads.push({});
      pushed.current = true;
    } catch {
      // Loader not ready or blocked by an ad blocker — the reserved box stays.
    }
  }, [enabled]);

  return (
    <div className={cn("my-6", className)}>
      <p className="mb-1 text-center text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-600">
        Advertisement
      </p>
      <div className={cn("flex items-center justify-center overflow-hidden", spec.wrapper)}>
        {enabled ? (
          <ins
            ref={insRef}
            className="adsbygoogle block"
            style={spec.insStyle}
            data-ad-client={adsenseClientId}
            data-ad-slot={slotId}
            {...(spec.adFormat ? { "data-ad-format": spec.adFormat } : {})}
            {...(spec.fullWidthResponsive ? { "data-full-width-responsive": "true" } : {})}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded border border-dashed border-zinc-300 bg-zinc-50 text-xs text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-600">
            Ad placeholder · {format}
          </div>
        )}
      </div>
    </div>
  );
}
