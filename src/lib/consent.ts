/**
 * Minimal cookie-consent state (client-side). Stored in localStorage + a cookie
 * so it persists and is readable by middleware/SSR later if needed.
 *
 * This is a lightweight baseline. For full GDPR/TCF compliance with personalized
 * ads you'd layer a Google-certified CMP / Consent Mode v2 on top (see
 * monetization.md). Until consent is "accepted", ads are requested
 * non-personalized.
 */

export const CONSENT_KEY = "cookie-consent";

export type ConsentValue = "accepted" | "rejected";

export function getStoredConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(CONSENT_KEY);
  return v === "accepted" || v === "rejected" ? v : null;
}

export function setStoredConsent(value: ConsentValue): void {
  window.localStorage.setItem(CONSENT_KEY, value);
  // 180 days, lax — enough for the consent signal; not a tracking cookie itself.
  document.cookie = `${CONSENT_KEY}=${value}; path=/; max-age=${60 * 60 * 24 * 180}; samesite=lax`;
  listeners.forEach((l) => l());
}

/* Tiny store so components can subscribe via useSyncExternalStore. The native
   `storage` event only fires in *other* tabs, so we also notify this tab. */
const listeners = new Set<() => void>();

export function subscribeConsent(callback: () => void): () => void {
  listeners.add(callback);
  if (typeof window !== "undefined") window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") window.removeEventListener("storage", callback);
  };
}
