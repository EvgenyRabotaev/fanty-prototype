'use client';

import {
  trackEvent,
  resolveCookieRegion,
  loadRegionOverride,
  type AnalyticsEventType,
  type CookieRegionMode,
} from './analytics';
import { collectBrowserSignals, evaluateGeoDecision } from './geo-vpn';

function getCurrentRegionMode(): CookieRegionMode {
  const override = loadRegionOverride();
  if (override) return override;
  const sig = collectBrowserSignals();
  const quick = evaluateGeoDecision(sig, 'live');
  return resolveCookieRegion(quick);
}

export function trackGameEvent(
  type: AnalyticsEventType,
  label: string,
  meta?: Record<string, string | number | boolean>
): void {
  try {
    const regionMode = getCurrentRegionMode();
    trackEvent(type, { label, ...(meta || {}) }, regionMode);
  } catch {
    // non-fatal
  }
}
