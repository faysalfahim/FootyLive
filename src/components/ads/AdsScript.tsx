/**
 * Loads the ad network's loader script. AdSense by default.
 *
 * - `strategy="afterInteractive"` so it loads AFTER hydration and never blocks
 *   LCP / first paint.
 * - Rendered only when a publisher id is configured, so dev/preview without env
 *   vars ship no third-party script at all.
 * - This is the only network <script>; swapping networks = editing this file.
 *
 * Server Component (next/script handles client injection).
 */

import Script from "next/script";
import { adsenseClientId } from "@/config/ads";

export function AdsScript() {
  if (!adsenseClientId) return null;

  return (
    <Script
      id="adsbygoogle-loader"
      strategy="afterInteractive"
      async
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
    />
  );
}
