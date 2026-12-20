"use client";

import posthog from "posthog-js";

export function trackEvent(
  event: string,
  properties?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") return;
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
  posthog.capture(event, properties);
}
