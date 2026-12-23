"use client";

import { useSyncExternalStore } from "react";
import { formatPriceFor, isIndianTimeZone } from "@/lib/format";

// The browser time zone never changes while the page is open, so there is nothing to subscribe to.
function subscribe() {
  return () => {};
}

function getSnapshot() {
  return isIndianTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
}

// The server cannot know the visitor's time zone: render INR first, then switch after hydration.
function getServerSnapshot() {
  return true;
}

/** True when the visitor's browser is set to an Indian time zone (always true during server rendering). */
export function useIsIndian() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Course fee in INR for visitors in India, in USD for everyone else when a USD price is set. */
export default function Price({ inr, usd }: { inr: number; usd: number | null }) {
  const isIndian = useIsIndian();
  return <>{formatPriceFor(inr, isIndian ? null : usd)}</>;
}
