'use client';

import {
  trackEvent,
  loadConsentState,
  resolveCookieRegion,
  loadRegionOverride,
  type AnalyticsEventType,
  type CookieRegionMode,
} from './analytics';
import {
  collectBrowserSignals,
  fetchIpGeo,
  evaluateGeoDecision,
  type GeoDecision,
} from './geo-vpn';

const UNLOCK_STORAGE_KEY = 'yesyes_unlocked_v1';
const ADMIN_CODES_STORAGE_KEY = 'yesyes_admin_codes_v1';

const BUILTIN_CODES = new Set([
  'YESYES2027',
  'YES-VALENTINE-8K2P',
  'YES-HOTEL-GRD1',
  'YES-BLOGGER-ALN9',
  'LOVE2027',
]);

export interface RegionalPricing {
  isRub: boolean;
  regionLabelRu: string;
  regionLabelEn: string;
  eveningPrice: string;
  fullPrice: string;
  railsRu: string;
  railsEn: string;
  vpnSuspected: boolean;
  regionMode: CookieRegionMode;
}

let cachedDecision: GeoDecision | null = null;
let geoPromise: Promise<GeoDecision> | null = null;

function getCurrentRegionMode(): CookieRegionMode {
  const override = loadRegionOverride();
  if (override) return override;
  if (cachedDecision) return resolveCookieRegion(cachedDecision);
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

export function computePricingFromDecision(d: GeoDecision): RegionalPricing {
  const isRub = d.recommendedCurrency === 'RUB';
  const regionMode = resolveCookieRegion(d);
  let regionLabelRu = '🇪🇺 ЕС / США · Карта / Apple Pay';
  let regionLabelEn = '🇪🇺 EU / US · Card / Apple Pay';
  if (d.likelyRealRegion === 'RU' && d.vpnSuspected) {
    regionLabelRu = '🇷🇺 РФ (через VPN) · СБП / Lava.top / Tribute';
    regionLabelEn = '🇷🇺 RU (via VPN) · SBP / Lava.top / Tribute';
  } else if (d.likelyRealRegion === 'RU') {
    regionLabelRu = '🇷🇺 Россия · СБП / Lava.top / Tribute';
    regionLabelEn = '🇷🇺 Russia · SBP / Lava.top / Tribute';
  } else if (d.likelyRealRegion === 'BY_CIS') {
    regionLabelRu = '🇧🇾 Беларусь / СНГ · СБП / Lava.top / Tribute';
    regionLabelEn = '🇧🇾 Belarus / CIS · SBP / Lava.top / Tribute';
  }

  return {
    isRub,
    regionLabelRu,
    regionLabelEn,
    eveningPrice: isRub ? '299 ₽' : '€4.99',
    fullPrice: isRub ? '490 ₽' : '€9.99',
    railsRu: isRub
      ? 'Оплата за 15 сек через Lava.top, Tribute или Telegram Stars — сразу получите код доступа.'
      : 'Instant checkout via Card, Apple Pay or Google Pay — unlock code delivered immediately.',
    railsEn: isRub
      ? 'Pay in 15 sec via Lava.top, Tribute or Telegram Stars — instant access code.'
      : 'Instant checkout via Card, Apple Pay or Google Pay — unlock code delivered immediately.',
    vpnSuspected: d.vpnSuspected,
    regionMode,
  };
}

export function getSyncPricing(): RegionalPricing {
  if (cachedDecision) return computePricingFromDecision(cachedDecision);
  const sig = collectBrowserSignals();
  const quick = evaluateGeoDecision(sig, 'live');
  return computePricingFromDecision(quick);
}

export function resolveLivePricing(): Promise<RegionalPricing> {
  if (cachedDecision) return Promise.resolve(computePricingFromDecision(cachedDecision));
  if (!geoPromise) {
    const baseSig = collectBrowserSignals();
    geoPromise = fetchIpGeo()
      .then((ipPatch) => {
        const merged = { ...baseSig, ...ipPatch };
        cachedDecision = evaluateGeoDecision(merged, 'live');
        return cachedDecision;
      })
      .catch(() => {
        cachedDecision = evaluateGeoDecision(baseSig, 'live');
        return cachedDecision;
      });
  }
  return geoPromise.then((d) => computePricingFromDecision(d));
}

export function isDeckUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return !!localStorage.getItem(UNLOCK_STORAGE_KEY);
  } catch {
    return false;
  }
}

export function getUnlockedCode(): string {
  if (typeof window === 'undefined') return '';
  try {
    return localStorage.getItem(UNLOCK_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function activateAccessCode(raw: string): { ok: boolean; code: string; tier?: string } {
  const code = String(raw || '').trim().toUpperCase();
  if (!code || code.length < 4) return { ok: false, code };

  let matched = BUILTIN_CODES.has(code);
  let tier = 'Full Access · 400 cards';

  try {
    const rawAdmin = localStorage.getItem(ADMIN_CODES_STORAGE_KEY);
    if (rawAdmin) {
      const list = JSON.parse(rawAdmin);
      if (Array.isArray(list)) {
        const found = list.find(
          (item: { code?: string; active?: boolean }) =>
            item && typeof item.code === 'string' && item.code.toUpperCase() === code && item.active !== false
        );
        if (found) {
          matched = true;
          tier = found.tier || tier;
          found.used = (Number(found.used) || 0) + 1;
          localStorage.setItem(ADMIN_CODES_STORAGE_KEY, JSON.stringify(list));
        }
      }
    }
  } catch {
    // ignore storage errors
  }

  if (!matched) return { ok: false, code };

  try {
    localStorage.setItem(UNLOCK_STORAGE_KEY, code);
  } catch {
    // ignore
  }
  trackGameEvent('access_code_activated', code, { code, tier });
  return { ok: true, code, tier };
}
