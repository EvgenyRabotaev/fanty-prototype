'use client';

import type { GeoDecision } from './geo-vpn';

export type CookieRegionMode = 'EU' | 'RU_DIRECT' | 'RU_VPN' | 'BY' | 'US';

export type AnalyticsEventType =
  | 'page_view'
  | 'cta_click'
  | 'scroll_depth'
  | 'page_exit'
  | 'consent_updated'
  | 'rage_click'
  | 'sample_card_flipped'
  | 'survey_started'
  | 'survey_completed'
  | 'room_created'
  | 'room_joined'
  | 'match_screen_seen'
  | 'paywall_opened'
  | 'access_code_activated';

export interface CookieConsentState {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
  decided: boolean;
  regionMode: CookieRegionMode;
  gpcDetected: boolean;
  updatedAt: string;
  version: string;
}

export interface ConsentLogEntry {
  id: string;
  timestamp: string;
  regionMode: CookieRegionMode;
  action: 'accept_all' | 'reject_non_essential' | 'save_custom' | 'gpc_opt_out' | 'notice_ack';
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
  gpc: boolean;
}

export interface AnalyticsEvent {
  id: string;
  type: AnalyticsEventType;
  timestamp: string;
  sessionId: string;
  path: string;
  geoBucket: CookieRegionMode;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  viewport: string;
  consentGated: boolean;
  payload: Record<string, string | number | boolean | null>;
}

export const ANALYTICS_STORAGE_KEY = 'yesyes_analytics_v1';
export const CONSENT_STORAGE_KEY = 'yesyes_cookie_consent_v1';
export const CONSENT_LOGS_KEY = 'yesyes_consent_logs_v1';
export const REGION_OVERRIDE_KEY = 'yesyes_cookie_region_override_v1';
export const SESSION_ID_KEY = 'yesyes_analytics_sid_v1';

export const ANALYTICS_EVENT_NAME = 'yesyes:analytics';
export const CONSENT_EVENT_NAME = 'yesyes:consent-changed';
export const OPEN_BANNER_EVENT_NAME = 'yesyes:open-cookie-banner';
export const REGION_OVERRIDE_EVENT_NAME = 'yesyes:cookie-region-override';

const MAX_EVENTS = 500;
const MAX_CONSENT_LOGS = 100;
const CONSENT_VERSION = '2026.12';

function uid(prefix: string): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return prefix + '_' + crypto.randomUUID().slice(0, 8);
    }
  } catch {
    // ignore
  }
  return prefix + '_' + Math.random().toString(36).slice(2, 10);
}

export function getSessionId(): string {
  if (typeof window === 'undefined') return 'ssr';
  try {
    let sid = sessionStorage.getItem(SESSION_ID_KEY);
    if (!sid) {
      sid = uid('sess');
      sessionStorage.setItem(SESSION_ID_KEY, sid);
    }
    return sid;
  } catch {
    return 'ephemeral';
  }
}

export function detectGpcSignal(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.globalPrivacyControl === true;
}

export function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export function getViewportString(): string {
  if (typeof window === 'undefined') return '0x0';
  return window.innerWidth + 'x' + window.innerHeight;
}

export function resolveCookieRegion(
  decision: GeoDecision,
  override?: CookieRegionMode | null
): CookieRegionMode {
  if (override) return override;
  const ip = decision.signals.ipCountryCode;
  const tz = decision.signals.browserTimeZone || '';
  if (ip === 'US' || tz.startsWith('America/')) return 'US';
  if (decision.likelyRealRegion === 'RU') {
    return decision.vpnSuspected ? 'RU_VPN' : 'RU_DIRECT';
  }
  if (decision.likelyRealRegion === 'BY_CIS') {
    return 'BY';
  }
  return 'EU';
}

export function getDefaultConsentForRegion(regionMode: CookieRegionMode): CookieConsentState {
  const gpcDetected = detectGpcSignal();
  // Strict opt-in for EU GDPR, RU via VPN (strictest-regime principle), and Belarus 99-З
  if (regionMode === 'EU' || regionMode === 'RU_VPN' || regionMode === 'BY') {
    return {
      necessary: true,
      analytics: false,
      marketing: false,
      preferences: false,
      decided: false,
      regionMode,
      gpcDetected,
      updatedAt: new Date().toISOString(),
      version: CONSENT_VERSION,
    };
  }
  // US CCPA/CPRA: Opt-out model, automatically honoring Global Privacy Control (GPC)
  if (regionMode === 'US') {
    return {
      necessary: true,
      analytics: !gpcDetected,
      marketing: !gpcDetected,
      preferences: true,
      decided: false,
      regionMode,
      gpcDetected,
      updatedAt: new Date().toISOString(),
      version: CONSENT_VERSION,
    };
  }
  // RU_DIRECT (152-ФЗ): Notice model with anonymous first-party analytics, marketing off by default
  return {
    necessary: true,
    analytics: true,
    marketing: false,
    preferences: true,
    decided: false,
    regionMode,
    gpcDetected,
    updatedAt: new Date().toISOString(),
    version: CONSENT_VERSION,
  };
}

export function loadConsentState(fallbackRegion: CookieRegionMode = 'EU'): CookieConsentState {
  if (typeof window === 'undefined') return getDefaultConsentForRegion(fallbackRegion);
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CookieConsentState;
      if (parsed && typeof parsed.analytics === 'boolean') {
        return {
          ...parsed,
          necessary: true,
          gpcDetected: detectGpcSignal(),
        };
      }
    }
  } catch {
    // ignore
  }
  return getDefaultConsentForRegion(fallbackRegion);
}

export function loadRegionOverride(): CookieRegionMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = sessionStorage.getItem(REGION_OVERRIDE_KEY) as CookieRegionMode | null;
    if (v === 'EU' || v === 'RU_DIRECT' || v === 'RU_VPN' || v === 'BY' || v === 'US') {
      return v;
    }
  } catch {
    // ignore
  }
  return null;
}

export function setRegionOverride(mode: CookieRegionMode | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (mode) sessionStorage.setItem(REGION_OVERRIDE_KEY, mode);
    else sessionStorage.removeItem(REGION_OVERRIDE_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(REGION_OVERRIDE_EVENT_NAME, { detail: { mode } }));
}

export function requestOpenCookieBanner(regionMode?: CookieRegionMode): void {
  if (typeof window === 'undefined') return;
  if (regionMode) setRegionOverride(regionMode);
  window.dispatchEvent(new CustomEvent(OPEN_BANNER_EVENT_NAME, { detail: { regionMode } }));
}

export function loadConsentLogs(): ConsentLogEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CONSENT_LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveConsentState(
  next: Omit<CookieConsentState, 'necessary' | 'updatedAt' | 'version' | 'gpcDetected'>,
  action: ConsentLogEntry['action']
): CookieConsentState {
  const gpc = detectGpcSignal();
  const full: CookieConsentState = {
    necessary: true,
    analytics: next.analytics,
    marketing: next.marketing,
    preferences: next.preferences,
    decided: next.decided,
    regionMode: next.regionMode,
    gpcDetected: gpc,
    updatedAt: new Date().toISOString(),
    version: CONSENT_VERSION,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(full));
      const logs = loadConsentLogs();
      const entry: ConsentLogEntry = {
        id: uid('cns'),
        timestamp: full.updatedAt,
        regionMode: full.regionMode,
        action,
        necessary: true,
        analytics: full.analytics,
        marketing: full.marketing,
        preferences: full.preferences,
        gpc,
      };
      const nextLogs = [entry, ...logs].slice(0, MAX_CONSENT_LOGS);
      localStorage.setItem(CONSENT_LOGS_KEY, JSON.stringify(nextLogs));
    } catch {
      // ignore storage quota errors
    }
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT_NAME, { detail: full }));
  }

  trackEvent(
    'consent_updated',
    {
      region_mode: full.regionMode,
      action,
      necessary: true,
      analytics: full.analytics,
      marketing: full.marketing,
      preferences: full.preferences,
      gpc,
    },
    full.regionMode
  );

  return full;
}

export function loadAnalyticsEvents(): AnalyticsEvent[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearAnalyticsEvents(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(ANALYTICS_STORAGE_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(ANALYTICS_EVENT_NAME, { detail: null }));
}

export function getScriptGateStatus(consent: CookieConsentState, regionMode: CookieRegionMode) {
  const analyticsAllowed = consent.analytics;
  const isRuOrBy = regionMode === 'RU_DIRECT' || regionMode === 'BY';
  return {
    necessary: {
      allowed: true,
      reasonRu: 'Всегда активно (состояние комнаты, язык, выбор куки)',
    },
    supabase: {
      allowed: analyticsAllowed,
      reasonRu: analyticsAllowed
        ? 'Разрешено · запись в таблицу analytics_events'
        : 'Заблокировано до согласия (Consent-gated)',
    },
    posthogEu: {
      allowed: analyticsAllowed,
      reasonRu: analyticsAllowed
        ? 'Разрешено · eu.i.posthog.com (серверы Франкфурт)'
        : 'Заблокировано до согласия (GDPR Opt-In)',
    },
    yandexMetrika: {
      allowed: analyticsAllowed && isRuOrBy,
      reasonRu: !isRuOrBy
        ? 'Отключено для региона ' + regionMode + ' (только РФ напрямую и РБ)'
        : analyticsAllowed
        ? 'Разрешено · вебвизор и клики для РФ/РБ'
        : 'Заблокировано пользователем (Consent-gated)',
    },
  };
}

/**
 * Plug-and-play external analytics adapter.
 * Respects user CookieConsent strictly before sending anything off-device.
 */
function dispatchExternalAdapters(event: AnalyticsEvent, consent: CookieConsentState): void {
  if (event.consentGated || !consent.analytics) {
    // Strictly blocked when analytics consent is false (e.g. EU GDPR pre-opt-in).
    return;
  }

  /* =========================================================================
   * 1. SUPABASE ADAPTER (table: public.analytics_events)
   * Uncomment when NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY are set:
   *
   * const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
   * const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
   * if (url && key) {
   *   fetch(`${url}/rest/v1/analytics_events`, {
   *     method: 'POST',
   *     headers: {
   *       'Content-Type': 'application/json',
   *       apikey: key,
   *       Authorization: `Bearer ${key}`,
   *       Prefer: 'return=minimal',
   *     },
   *     body: JSON.stringify({
   *       event_type: event.type,
   *       session_id: event.sessionId,
   *       page_path: event.path,
   *       geo_bucket: event.geoBucket,
   *       device_type: event.deviceType,
   *       viewport: event.viewport,
   *       payload: event.payload,
   *       created_at: event.timestamp,
   *     }),
   *     keepalive: true,
   *   }).catch(() => {});
   * }
   * ========================================================================= */

  /* =========================================================================
   * 2. POSTHOG EU ADAPTER (https://eu.i.posthog.com - GDPR-safe Frankfurt cloud)
   *
   * const ph = (window as unknown as { posthog?: { capture: (n: string, p: unknown) => void } }).posthog;
   * if (ph) ph.capture(event.type, { ...event.payload, geo_bucket: event.geoBucket, path: event.path });
   * ========================================================================= */

  /* =========================================================================
   * 3. YANDEX METRIKA ADAPTER (STRICTLY RU_DIRECT & BY ONLY - never EU/US)
   *
   * if (event.geoBucket === 'RU_DIRECT' || event.geoBucket === 'BY') {
   *   const ym = (window as unknown as { ym?: (id: number, fn: string, ...args: unknown[]) => void }).ym;
   *   const counterId = Number(process.env.NEXT_PUBLIC_YM_ID || 0);
   *   if (ym && counterId) ym(counterId, 'reachGoal', event.type, event.payload);
   * }
   * ========================================================================= */
}

export function trackEvent(
  type: AnalyticsEventType,
  payload: Record<string, string | number | boolean | null>,
  geoBucketOverride?: CookieRegionMode
): AnalyticsEvent | null {
  if (typeof window === 'undefined') return null;
  const region = geoBucketOverride ?? loadRegionOverride() ?? 'EU';
  const consent = loadConsentState(region);
  const effectiveRegion = geoBucketOverride ?? consent.regionMode ?? region;
  const consentGated = type !== 'consent_updated' && !consent.analytics;

  const event: AnalyticsEvent = {
    id: uid('evt'),
    type,
    timestamp: new Date().toISOString(),
    sessionId: getSessionId(),
    path: window.location.pathname,
    geoBucket: effectiveRegion,
    deviceType: getDeviceType(),
    viewport: getViewportString(),
    consentGated,
    payload,
  };

  try {
    const existing = loadAnalyticsEvents();
    const updated = [event, ...existing].slice(0, MAX_EVENTS);
    localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }

  window.dispatchEvent(new CustomEvent(ANALYTICS_EVENT_NAME, { detail: event }));
  dispatchExternalAdapters(event, consent);
  return event;
}

export function initClientTracker(getRegionMode: () => CookieRegionMode): () => void {
  if (typeof window === 'undefined') return () => {};

  const enteredAt = Date.now();
  const scrollMilestones = new Set<number>();
  let exitTracked = false;
  const recentClicks: { t: number; x: number; y: number }[] = [];

  // 1. Track page_view with UTM & referrer
  const params = new URLSearchParams(window.location.search);
  trackEvent(
    'page_view',
    {
      path: window.location.pathname,
      referrer: document.referrer || 'direct',
      utm_source: params.get('utm_source'),
      utm_medium: params.get('utm_medium'),
      utm_campaign: params.get('utm_campaign'),
      ref: params.get('ref'),
    },
    getRegionMode()
  );

  // 2. Track cta_click & rage_click
  const onClick = (ev: MouseEvent) => {
    const now = Date.now();
    recentClicks.push({ t: now, x: ev.clientX, y: ev.clientY });
    while (recentClicks.length > 0 && now - recentClicks[0].t > 800) {
      recentClicks.shift();
    }
    const nearby = recentClicks.filter(
      (c) => Math.hypot(c.x - ev.clientX, c.y - ev.clientY) <= 48
    );
    const target = ev.target as HTMLElement | null;
    const interactive = target?.closest('button, a, [data-track]') as HTMLElement | null;
    const label = (
      interactive?.getAttribute('data-track') ||
      interactive?.getAttribute('aria-label') ||
      interactive?.textContent ||
      target?.tagName ||
      'element'
    )
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 64);
    const elementId =
      interactive?.id ||
      interactive?.getAttribute('data-track') ||
      interactive?.getAttribute('href') ||
      interactive?.tagName.toLowerCase() ||
      'area';

    if (nearby.length >= 3) {
      recentClicks.length = 0;
      trackEvent(
        'rage_click',
        {
          element_id: elementId,
          label,
          clicks_in_800ms: nearby.length,
          page_path: window.location.pathname,
        },
        getRegionMode()
      );
    }

    if (interactive) {
      trackEvent(
        'cta_click',
        {
          element_id: elementId,
          label,
          page_path: window.location.pathname,
        },
        getRegionMode()
      );
    }
  };

  // 3. Track scroll_depth (25 / 50 / 75 / 100%)
  const onScroll = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.round((window.scrollY / maxScroll) * 100));
    for (const m of [25, 50, 75, 100]) {
      if (pct >= m && !scrollMilestones.has(m)) {
        scrollMilestones.add(m);
        trackEvent(
          'scroll_depth',
          {
            depth_pct: m,
            page_path: window.location.pathname,
          },
          getRegionMode()
        );
      }
    }
  };

  // 4. Track page_exit via visibilitychange / pagehide
  const recordExit = (trigger: string) => {
    if (exitTracked) return;
    exitTracked = true;
    trackEvent(
      'page_exit',
      {
        duration_ms: Math.max(0, Date.now() - enteredAt),
        last_path: window.location.pathname,
        max_scroll_pct: Math.max(0, ...Array.from(scrollMilestones)),
        trigger,
      },
      getRegionMode()
    );
  };

  const onVisibility = () => {
    if (document.visibilityState === 'hidden') recordExit('visibilitychange');
  };
  const onPageHide = () => recordExit('pagehide');

  document.addEventListener('click', onClick, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onPageHide);

  return () => {
    document.removeEventListener('click', onClick);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onPageHide);
  };
}

export function exportEventsAsJson(events: AnalyticsEvent[]): void {
  const blob = new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' });
  triggerDownload(blob, 'yesyes-analytics-' + new Date().toISOString().slice(0, 10) + '.json');
}

export function exportEventsAsCsv(events: AnalyticsEvent[]): void {
  const headers = [
    'id',
    'timestamp',
    'type',
    'sessionId',
    'path',
    'geoBucket',
    'deviceType',
    'viewport',
    'consentGated',
    'payload',
  ];
  const escape = (v: unknown) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const rows = [
    headers.join(','),
    ...events.map((e) =>
      [
        e.id,
        e.timestamp,
        e.type,
        e.sessionId,
        e.path,
        e.geoBucket,
        e.deviceType,
        e.viewport,
        e.consentGated,
        JSON.stringify(e.payload),
      ]
        .map(escape)
        .join(',')
    ),
  ];
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
  triggerDownload(blob, 'yesyes-analytics-' + new Date().toISOString().slice(0, 10) + '.csv');
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
