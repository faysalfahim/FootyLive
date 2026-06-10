/**
 * Ad configuration — the single source for network IDs and slot dimensions.
 *
 * All IDs come from env (NEXT_PUBLIC_* so the client-side <AdSlot> can read the
 * inlined values). If `NEXT_PUBLIC_ADSENSE_CLIENT_ID` is unset, <AdSlot> renders
 * a sized placeholder instead, so local dev / previews never break.
 *
 * To swap networks (Ezoic, Media.net, …) you only touch <AdSlot> + <AdsScript>
 * and these IDs — placements across the app stay identical.
 */

/** AdSense publisher id, e.g. "ca-pub-1234567890123456". */
export const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID ?? "";

/** Per-placement ad-unit slot ids (created in the AdSense dashboard). */
export const adSlots = {
  leaderboard: process.env.NEXT_PUBLIC_ADSENSE_SLOT_LEADERBOARD ?? "",
  rectangle: process.env.NEXT_PUBLIC_ADSENSE_SLOT_RECTANGLE ?? "",
  inArticle: process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE ?? "",
} as const;

export type AdFormat = "leaderboard" | "rectangle" | "in-article";

/**
 * Reserved dimensions per format. The KEY to zero CLS: the wrapper has a FIXED
 * height (and `overflow-hidden` in <AdSlot>), so whatever the ad renders, it can
 * never push surrounding content. The <ins> simply fills the reserved box.
 */
export const AD_FORMATS: Record<
  AdFormat,
  {
    /** Tailwind classes giving the reserved, fixed-size box. */
    wrapper: string;
    /** Inline style applied to the <ins> (must have explicit size). */
    insStyle: React.CSSProperties;
    /** AdSense `data-ad-format` (omit for fixed-size units). */
    adFormat?: string;
    /** AdSense `data-full-width-responsive`. */
    fullWidthResponsive?: boolean;
  }
> = {
  // Full-width banner, capped at 728px, 90px tall on every breakpoint.
  leaderboard: {
    wrapper: "mx-auto w-full max-w-[728px] h-[90px]",
    insStyle: { display: "block", width: "100%", height: "90px" },
    adFormat: "horizontal",
    fullWidthResponsive: true,
  },
  // Classic fixed 300×250 medium rectangle.
  rectangle: {
    wrapper: "mx-auto h-[250px] w-[300px]",
    insStyle: { display: "block", width: "300px", height: "250px" },
  },
  // In-content unit, full width up to 680px, reserved 280px tall.
  "in-article": {
    wrapper: "mx-auto w-full max-w-[680px] h-[280px]",
    insStyle: { display: "block", width: "100%", height: "280px" },
    adFormat: "auto",
    fullWidthResponsive: true,
  },
};

export function isAdsConfigured(): boolean {
  return Boolean(adsenseClientId);
}
