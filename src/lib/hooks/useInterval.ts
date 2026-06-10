/**
 * Declarative setInterval (the well-known Dan Abramov pattern).
 *
 * Pass `delay = null` to pause — the board uses this to stop polling when the
 * tab is hidden or when the selected day isn't "today". The latest `callback`
 * is always invoked without resetting the timer.
 */

"use client";

import { useEffect, useRef } from "react";

export function useInterval(
  callback: () => void,
  delay: number | null,
  options: { immediate?: boolean } = {},
): void {
  const { immediate = false } = options;
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return;
    // Fire once on (re)start so a freshly visible board updates immediately,
    // not after a full interval. Routed through the ref so it stays decoupled
    // from React state.
    if (immediate) savedCallback.current();
    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay, immediate]);
}
