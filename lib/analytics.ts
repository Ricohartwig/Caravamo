/**
 * Lightweight, PII-free analytics helper.
 * Prefer existing dataLayer / gtag when present; otherwise console in development.
 */

export type AnalyticsPayload = Record<string, string | number | boolean | null | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, payload: AnalyticsPayload = {}): void {
  if (typeof window === "undefined") {
    return;
  }

  const clean = sanitize(payload);
  const event = { event: name, ...clean };

  try {
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push(event);
  } catch {
    // ignore
  }

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, clean);
    }
  } catch {
    // ignore
  }

  if (process.env.NODE_ENV === "development") {
    console.info("[analytics]", name, clean);
  }
}

function sanitize(payload: AnalyticsPayload): Record<string, string | number | boolean> {
  const next: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (value === null || value === undefined) {
      continue;
    }
    if (typeof value === "string") {
      const trimmed = value.trim().slice(0, 80);
      if (!trimmed || looksLikePii(trimmed)) {
        continue;
      }
      next[key] = trimmed;
      continue;
    }
    next[key] = value;
  }
  return next;
}

function looksLikePii(value: string): boolean {
  return /@|\+?\d[\d\s()-]{6,}|^\d{4,}$/.test(value);
}
