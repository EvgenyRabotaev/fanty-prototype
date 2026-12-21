'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import {
  ANALYTICS_EVENT_NAME,
  CONSENT_EVENT_NAME,
  REGION_OVERRIDE_EVENT_NAME,
  clearAnalyticsEvents,
  exportEventsAsCsv,
  exportEventsAsJson,
  getDefaultConsentForRegion,
  getScriptGateStatus,
  loadAnalyticsEvents,
  loadConsentLogs,
  loadConsentState,
  loadRegionOverride,
  requestOpenCookieBanner,
  resolveCookieRegion,
  setRegionOverride,
  type AnalyticsEvent,
  type ConsentLogEntry,
  type CookieConsentState,
  type CookieRegionMode,
} from '../../../lib/analytics';

type DataMode = 'combined' | 'live' | 'demo';
type TabId = 'overview' | 'funnel' | 'ab' | 'cookies' | 'revenue';

interface AccessCode {
  code: string;
  tier: string;
  maxUses: string;
  used: number;
  createdAt: string;
  active: boolean;
}

const CODES_STORAGE_KEY = 'yesyes_admin_codes_v1';

const INITIAL_CODES: AccessCode[] = [
  {
    code: 'YES-VALENTINE-8K2P',
    tier: 'Вечер вдвоём (390 ₽)',
    maxUses: '50',
    used: 19,
    createdAt: '2026-12-20',
    active: true,
  },
  {
    code: 'YES-HOTEL-GRD1',
    tier: 'VIP Отель · 7 дней',
    maxUses: '∞',
    used: 42,
    createdAt: '2026-12-18',
    active: true,
  },
  {
    code: 'YES-BLOGGER-ALN9',
    tier: 'Pro 30 дней (690 ₽)',
    maxUses: '100',
    used: 31,
    createdAt: '2026-12-16',
    active: true,
  },
];

const DEMO_HOURLY = [
  148, 112, 74, 48, 34, 29, 38, 62, 95, 134, 178, 210, 236, 248, 265, 290, 342, 418, 512, 645,
  820, 965, 910, 610,
];

const DEMO_GEO: { key: CookieRegionMode; label: string; color: string; count: number }[] = [
  { key: 'RU_DIRECT', label: 'РФ напрямую', color: '#e8a87c', count: 2940 },
  { key: 'RU_VPN', label: 'РФ через VPN', color: '#f472b6', count: 1620 },
  { key: 'BY', label: 'Беларусь', color: '#c084fc', count: 980 },
  { key: 'EU', label: 'ЕС / UK', color: '#60a5fa', count: 1140 },
  { key: 'US', label: 'США / Global', color: '#34d399', count: 480 },
];

const DEMO_FUNNEL = [
  { step: '1. Заход на сайт', count: 7160 },
  { step: '2. Старт анкеты', count: 4380 },
  { step: '3. 50% анкеты', count: 3290 },
  { step: '4. Экран совпадений', count: 2610 },
  { step: '5. Открыт пейволл', count: 1490 },
  { step: '6. Оплата (₽ / €)', count: 418 },
];

const DEMO_EXITS = [
  {
    screen: '/ru/ (QR-вход в комнату на 2 телефона)',
    dropPct: 34,
    medianSec: 47,
    severity: 'bad' as const,
    diagnosis: 'QR join mobile timeout — 34% drop-off (партнёр долго сканирует, добавить 1-тап ссылку в Telegram)',
  },
  {
    screen: '/v/valentine/ (Paywall · выбор карты)',
    dropPct: 26,
    medianSec: 29,
    severity: 'warn' as const,
    diagnosis: 'Часть пользователей с VPN видели € вместо ₽ — включён авто-детект RU·VPN + СБП',
  },
  {
    screen: '/ru/ (Анкета · вопрос 8 из 16)',
    dropPct: 18,
    medianSec: 84,
    severity: 'warn' as const,
    diagnosis: 'Усталость на длинной анкете — сократить быстрый старт до 10 вопросов',
  },
  {
    screen: '/v/warm/ (Первый экран · скролл < 25%)',
    dropPct: 14,
    medianSec: 11,
    severity: 'ok' as const,
    diagnosis: 'Холодный трафик с органики — карточка-тизер удерживает 86% визитов',
  },
  {
    screen: '/v/lovense/ (Подключение игрушки)',
    dropPct: 8,
    medianSec: 36,
    severity: 'ok' as const,
    diagnosis: 'Нет Web Bluetooth в Safari iOS — пользователи переключаются в Симулятор',
  },
];

const DEMO_AB = [
  {
    path: '/v/noir/',
    name: 'Ночная искра (Noir 18+)',
    visits: 2640,
    ctr: '41.8%',
    surveyStart: '66.4%',
    paidConv: '6.9%',
    winner: 'Лучшая оплата вечером',
  },
  {
    path: '/v/play/',
    name: 'Старт за 10 сек (Play-First)',
    visits: 2410,
    ctr: '54.2%',
    surveyStart: '71.0%',
    paidConv: '5.4%',
    winner: 'Лидер по CTR (TikTok)',
  },
  {
    path: '/v/warm/',
    name: 'Тёплый вечер (Warm Editorial)',
    visits: 2110,
    ctr: '36.5%',
    surveyStart: '55.8%',
    paidConv: '4.8%',
    winner: null,
  },
];

const DEMO_TOP_CLICKS = [
  { label: 'Начать тайный опрос (Noir CTA)', clicks: 1104 },
  { label: 'Комната на 2 телефона (QR / код)', clicks: 892 },
  { label: 'Тянуть карточку сейчас (/v/play)', clicks: 845 },
  { label: 'Открыть все совпадения (Paywall 390 ₽)', clicks: 634 },
  { label: 'Бросить 3D-кубики (/v/dice)', clicks: 518 },
  { label: 'Крутить Колесо желаний (/v/roulette)', clicks: 462 },
  { label: 'Скачать Stories-карточку PNG', clicks: 419 },
  { label: 'Оплата Telegram Stars (350 ⭐)', clicks: 356 },
  { label: 'Отправить намёк партнёру (/v/aviasales)', clicks: 312 },
  { label: 'Переключить валюту ₽ / €', clicks: 274 },
];

const DEMO_CONSENT_RATES: { mode: CookieRegionMode; label: string; optInPct: number; note: string }[] = [
  { mode: 'RU_DIRECT', label: 'Россия (152-ФЗ)', optInPct: 94, note: 'Уведомление + анонимная статистика' },
  { mode: 'US', label: 'США (CCPA / CPRA)', optInPct: 89, note: 'Opt-Out модель, 11% GPC/отказ' },
  { mode: 'RU_VPN', label: 'РФ через VPN (GDPR RU)', optInPct: 74, note: 'Строгий Opt-In на русском' },
  { mode: 'BY', label: 'Беларусь (99-З)', optInPct: 71, note: 'Согласие + трансграничная передача' },
  { mode: 'EU', label: 'ЕС / UK (GDPR)', optInPct: 62, note: 'Строгий Opt-In (равнозначные кнопки)' },
];

const DEMO_PARTNERS = [
  {
    ref: '?ref=hotel_grodno',
    partner: 'Бутик-отель «Неман», Гродно',
    type: 'Отель · QR на тумбочке',
    scans: 412,
    paid: 64,
    gross: '24 960 ₽',
    payout: '7 488 ₽ (30%)',
    status: 'Активен',
  },
  {
    ref: '?ref=glamp_karelia',
    partner: 'Глэмпинг «Тихий мыс», Карелия',
    type: 'Глэмпинг · 18 домиков',
    scans: 328,
    paid: 51,
    gross: '19 890 ₽',
    payout: '5 967 ₽ (30%)',
    status: 'Активен',
  },
  {
    ref: '?ref=tg_psiholog_alena',
    partner: 'TG-канал «Близость без стыда»',
    type: 'Блогер · Telegram',
    scans: 1290,
    paid: 118,
    gross: '46 020 ₽',
    payout: '13 806 ₽ (30%)',
    status: 'Топ-партнёр',
  },
  {
    ref: '?ref=tt_couple_vibes',
    partner: 'TikTok @couple.vibes.eu',
    type: 'Блогер · Reels/TikTok',
    scans: 940,
    paid: 72,
    gross: '€359.28',
    payout: '€107.78 (30%)',
    status: 'Активен',
  },
  {
    ref: '?ref=spa_minsk',
    partner: 'SPA-комплекс «Вечер», Минск',
    type: 'B2B · Подарочный сертификат',
    scans: 215,
    paid: 39,
    gross: '15 210 ₽',
    payout: '4 563 ₽ (30%)',
    status: 'Выплата 1-го',
  },
];

const REGION_TESTERS: { mode: CookieRegionMode; title: string; sub: string }[] = [
  { mode: 'EU', title: '🇪🇺 EU GDPR', sub: 'Строгий Opt-In · 18+' },
  { mode: 'RU_DIRECT', title: '🇷🇺 RU 152-ФЗ', sub: 'Уведомление + РКН' },
  { mode: 'RU_VPN', title: '🛡️ RU через VPN', sub: 'GDPR на русском' },
  { mode: 'BY', title: '🇧🇾 BY 99-З', sub: 'НЦЗПД + трансгранич.' },
  { mode: 'US', title: '🇺🇸 US CCPA', sub: 'Opt-Out + GPC' },
];

function buildSparklinePoints(values: number[], width = 520, height = 120): string {
  const max = Math.max(...values, 1);
  const stepX = width / Math.max(values.length - 1, 1);
  return values
    .map((v, i) => {
      const x = Math.round(i * stepX * 10) / 10;
      const y = Math.round((height - 12 - (v / max) * (height - 24)) * 10) / 10;
      return x + ',' + y;
    })
    .join(' ');
}

function randomCodeChunk(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export default function AdminDashboardPage() {
  const geo = useVariantGeo();
  const [dataMode, setDataMode] = useState<DataMode>('combined');
  const [tab, setTab] = useState<TabId>('overview');

  const [liveEvents, setLiveEvents] = useState<AnalyticsEvent[]>([]);
  const [consent, setConsent] = useState<CookieConsentState>(() => getDefaultConsentForRegion('EU'));
  const [consentLogs, setConsentLogs] = useState<ConsentLogEntry[]>([]);
  const [regionOverride, setRegionOverrideState] = useState<CookieRegionMode | null>(null);

  // Promo / Access Code Generator state
  const [codes, setCodes] = useState<AccessCode[]>(INITIAL_CODES);
  const [codeCampaign, setCodeCampaign] = useState('VALENTINE');
  const [codeTier, setCodeTier] = useState('Вечер вдвоём (390 ₽)');
  const [codeMaxUses, setCodeMaxUses] = useState('50');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const activeRegion = useMemo(
    () => resolveCookieRegion(geo.decision, regionOverride),
    [geo.decision, regionOverride]
  );

  useEffect(() => {
    setLiveEvents(loadAnalyticsEvents());
    setConsentLogs(loadConsentLogs());
    const ov = loadRegionOverride();
    setRegionOverrideState(ov);
    setConsent(loadConsentState(resolveCookieRegion(geo.decision, ov)));

    try {
      const savedCodes = localStorage.getItem(CODES_STORAGE_KEY);
      if (savedCodes) {
        const parsed = JSON.parse(savedCodes);
        if (Array.isArray(parsed) && parsed.length > 0) setCodes(parsed);
      }
    } catch {
      // ignore
    }

    const onAnalytics = () => setLiveEvents(loadAnalyticsEvents());
    const onConsent = (ev: Event) => {
      const next = (ev as CustomEvent<CookieConsentState>).detail;
      if (next) setConsent(next);
      setConsentLogs(loadConsentLogs());
    };
    const onRegion = (ev: Event) => {
      const detail = (ev as CustomEvent<{ mode: CookieRegionMode | null }>).detail;
      setRegionOverrideState(detail?.mode ?? null);
    };

    window.addEventListener(ANALYTICS_EVENT_NAME, onAnalytics);
    window.addEventListener(CONSENT_EVENT_NAME, onConsent);
    window.addEventListener(REGION_OVERRIDE_EVENT_NAME, onRegion);
    return () => {
      window.removeEventListener(ANALYTICS_EVENT_NAME, onAnalytics);
      window.removeEventListener(CONSENT_EVENT_NAME, onConsent);
      window.removeEventListener(REGION_OVERRIDE_EVENT_NAME, onRegion);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Computed metrics based on DataMode
  const livePageViews = liveEvents.filter((e) => e.type === 'page_view').length;
  const liveClicks = liveEvents.filter((e) => e.type === 'cta_click' || e.type === 'rage_click');
  const liveExits = liveEvents.filter((e) => e.type === 'page_exit');
  const liveGatedCount = liveEvents.filter((e) => e.consentGated).length;

  const kpis = useMemo(() => {
    if (dataMode === 'live') {
      const uniqueSessions = new Set(liveEvents.map((e) => e.sessionId)).size || 1;
      const avgExitSec =
        liveExits.length > 0
          ? Math.round(
              liveExits.reduce((s, e) => s + Number(e.payload.duration_ms || 0), 0) /
                liveExits.length /
                1000
            )
          : 42;
      return [
        {
          label: 'Визиты (Live)',
          val: String(livePageViews),
          delta: liveEvents.length + ' событий в localStorage',
          warn: false,
        },
        {
          label: 'Уникальные пары (сессии)',
          val: String(uniqueSessions),
          delta: 'Текущий браузер · реальный трекинг',
          warn: false,
        },
        {
          label: 'Клики по кнопкам',
          val: String(liveClicks.length),
          delta: liveGatedCount > 0 ? liveGatedCount + ' Consent-gated (GDPR)' : 'Все события активны',
          warn: liveGatedCount > 0,
        },
        {
          label: 'Выручка (тест)',
          val: '0 ₽ · €0',
          delta: 'Режим реальной сессии без оплат',
          warn: false,
        },
        {
          label: 'Среднее время на экране',
          val: avgExitSec + ' сек',
          delta: liveExits.length + ' зафиксированных уходов',
          warn: false,
        },
        {
          label: 'Регион / Куки',
          val: activeRegion,
          delta: consent.analytics ? 'Аналитика разрешена' : 'Аналитика заблокирована',
          warn: !consent.analytics,
        },
      ];
    }

    const extraViews = dataMode === 'combined' ? livePageViews : 0;
    return [
      {
        label: 'Визиты за 7 дней',
        val: (7160 + extraViews).toLocaleString('ru-RU'),
        delta: dataMode === 'combined' ? '+18.4% к прошлой нед. · +' + extraViews + ' live' : '+18.4% к прошлой неделе',
        warn: false,
      },
      {
        label: 'Уникальные пары',
        val: (3420 + (extraViews > 0 ? 1 : 0)).toLocaleString('ru-RU'),
        delta: '61% заходят с 2 телефонов (QR/код)',
        warn: false,
      },
      {
        label: 'Конверсия в оплату',
        val: '5.84%',
        delta: '418 оплат · пик в пт/сб 21:00–00:30',
        warn: false,
      },
      {
        label: 'Выручка (₽ + €)',
        val: '129 480 ₽ + €714',
        delta: '≈ 204 450 ₽ эквивалент за неделю',
        warn: false,
      },
      {
        label: 'Среднее время на сайте',
        val: '14м 28с',
        delta: '+2м 10с у пар с тайным опросом',
        warn: false,
      },
      {
        label: 'Показатель отказов',
        val: '22.6%',
        delta: 'Ниже на /v/play (16.4%)',
        warn: false,
      },
    ];
  }, [dataMode, liveEvents, livePageViews, liveClicks.length, liveExits, liveGatedCount, activeRegion, consent.analytics]);

  const geoBreakdown = useMemo(() => {
    const liveCounts: Record<CookieRegionMode, number> = {
      RU_DIRECT: 0,
      RU_VPN: 0,
      BY: 0,
      EU: 0,
      US: 0,
    };
    for (const e of liveEvents) {
      liveCounts[e.geoBucket] = (liveCounts[e.geoBucket] || 0) + 1;
    }
    return DEMO_GEO.map((g) => ({
      ...g,
      value:
        dataMode === 'live'
          ? liveCounts[g.key]
          : dataMode === 'combined'
          ? g.count + liveCounts[g.key]
          : g.count,
    }));
  }, [dataMode, liveEvents]);

  const geoTotal = Math.max(
    1,
    geoBreakdown.reduce((sum, g) => sum + g.value, 0)
  );

  const mergedHeatmap = useMemo(() => {
    const liveMap = new Map<string, number>();
    for (const c of liveClicks) {
      const lbl = String(c.payload.label || c.payload.element_id || 'Кнопка');
      liveMap.set(lbl, (liveMap.get(lbl) || 0) + 1);
    }
    if (dataMode === 'live') {
      return Array.from(liveMap.entries())
        .map(([label, clicks]) => ({ label, clicks, isLive: true }))
        .sort((a, b) => b.clicks - a.clicks)
        .slice(0, 10);
    }
    const base = DEMO_TOP_CLICKS.map((item) => ({
      label: item.label,
      clicks: item.clicks + (dataMode === 'combined' ? liveMap.get(item.label) || 0 : 0),
      isLive: false,
    }));
    if (dataMode === 'combined') {
      for (const [label, clicks] of liveMap.entries()) {
        if (!base.some((b) => b.label === label)) {
          base.unshift({ label: '🔴 LIVE: ' + label, clicks, isLive: true });
        }
      }
    }
    return base.slice(0, 10);
  }, [dataMode, liveClicks]);

  const maxHeat = Math.max(1, ...mergedHeatmap.map((h) => h.clicks));
  const scriptGate = getScriptGateStatus(consent, activeRegion);
  const sparkPoints = useMemo(() => buildSparklinePoints(DEMO_HOURLY), []);

  const handleGenerateCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrefix = (codeCampaign || 'YES').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12) || 'PROMO';
    const newCode: AccessCode = {
      code: 'YES-' + cleanPrefix + '-' + randomCodeChunk(),
      tier: codeTier,
      maxUses: codeMaxUses,
      used: 0,
      createdAt: new Date().toISOString().slice(0, 10),
      active: true,
    };
    const next = [newCode, ...codes];
    setCodes(next);
    try {
      localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleCopyCode = (code: string) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // ignore
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode((cur) => (cur === code ? null : cur)), 1800);
  };

  const handleToggleCode = (code: string) => {
    const next = codes.map((c) => (c.code === code ? { ...c, active: !c.active } : c));
    setCodes(next);
    try {
      localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSwitchCookieRegion = (mode: CookieRegionMode, openBanner: boolean) => {
    setRegionOverride(mode);
    if (openBanner) {
      requestOpenCookieBanner(mode);
    }
  };

  return (
    <div className="adm-page">
      <VariantTopBar geo={geo} theme="noir" current="admin" />

      <main className="adm-wrap">
        <section className="adm-hero">
          <div>
            <div className="adm-eyebrow">YesYes · Founder Command Center · /v/admin/</div>
            <h1>Аналитика, воронка и мультирегионные куки</h1>
            <p className="adm-sub">
              Живой сбор кликов, скролла, уходов и согласий прямо в браузере (localStorage) + готовые адаптеры под Supabase, PostHog EU и Яндекс.Метрику (РФ/РБ).
            </p>
          </div>
          <div className="adm-actions">
            <button
              type="button"
              className="adm-btn adm-btn--rose"
              data-track="admin_reopen_cookies"
              onClick={() => requestOpenCookieBanner(activeRegion)}
            >
              🍪 Куки ({activeRegion})
            </button>
            <button
              type="button"
              className="adm-btn"
              data-track="admin_export_json"
              onClick={() => exportEventsAsJson(liveEvents)}
            >
              ⬇ JSON ({liveEvents.length})
            </button>
            <button
              type="button"
              className="adm-btn"
              data-track="admin_export_csv"
              onClick={() => exportEventsAsCsv(liveEvents)}
            >
              ⬇ CSV
            </button>
          </div>
        </section>

        {/* Data Source Mode Switch */}
        <section className="adm-toolbar" aria-label="Режим данных">
          <div className="adm-mode-seg" role="group" aria-label="Переключатель источника данных">
            <button
              type="button"
              className={dataMode === 'combined' ? 'is-on' : ''}
              onClick={() => setDataMode('combined')}
            >
              Комбо: Демо + Live ({liveEvents.length})
            </button>
            <button
              type="button"
              className={dataMode === 'live' ? 'is-on' : ''}
              onClick={() => setDataMode('live')}
            >
              Реальные события сессии
            </button>
            <button
              type="button"
              className={dataMode === 'demo' ? 'is-on' : ''}
              onClick={() => setDataMode('demo')}
            >
              Демо (неделя после запуска)
            </button>
          </div>

          <div className="adm-actions">
            <span className={'adm-pill ' + (consent.analytics ? 'adm-pill--ok' : 'adm-pill--warn')}>
              {consent.analytics ? '● Трекинг: разрешён' : '● Consent-gated (заблокирован)'}
            </span>
            {liveEvents.length > 0 && (
              <button
                type="button"
                className="adm-btn adm-btn--danger"
                onClick={() => clearAnalyticsEvents()}
              >
                Очистить Live-лог
              </button>
            )}
          </div>
        </section>

        {/* 5 Tabs */}
        <nav className="adm-tabs" role="tablist" aria-label="Разделы админки">
          {(
            [
              { id: 'overview', label: '1. Пульт' },
              { id: 'funnel', label: '2. Воронка и уходы' },
              { id: 'ab', label: '3. Клики и A/B-тесты' },
              { id: 'cookies', label: '4. Куки и регионы' },
              { id: 'revenue', label: '5. Коды доступа и B2B' },
            ] as { id: TabId; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={'adm-tab ' + (tab === t.id ? 'is-active' : '')}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <>
            <section className="adm-kpi-grid">
              {kpis.map((k) => (
                <article key={k.label} className="adm-kpi">
                  <div className="adm-kpi-label">{k.label}</div>
                  <div className="adm-kpi-val">{k.val}</div>
                  <div className={'adm-kpi-delta ' + (k.warn ? 'is-warn' : '')}>{k.delta}</div>
                </article>
              ))}
            </section>

            <section className="adm-grid-2">
              <div className="adm-card">
                <h2>Распределение по Geo и VPN</h2>
                <p className="adm-card-sub">
                  Авторазделение прямых визитов и пользователей из РФ через европейский VPN
                </p>
                <div className="adm-geo-bar" aria-label="Geo breakdown bar">
                  {geoBreakdown.map((g) => (
                    <div
                      key={g.key}
                      style={{
                        width: Math.max(g.value > 0 ? 3 : 0, (g.value / geoTotal) * 100) + '%',
                        background: g.color,
                      }}
                      title={g.label + ': ' + g.value}
                    />
                  ))}
                </div>
                <div className="adm-geo-legend">
                  {geoBreakdown.map((g) => {
                    const pct = Math.round((g.value / geoTotal) * 100);
                    return (
                      <div key={g.key} className="adm-geo-item">
                        <span className="adm-geo-left">
                          <span className="adm-dot" style={{ background: g.color }} />
                          <span>{g.label}</span>
                        </span>
                        <strong>
                          {g.value.toLocaleString('ru-RU')} ({pct}%)
                        </strong>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="adm-card">
                <h2>Почасовой трафик (24ч · MSK/Minsk)</h2>
                <p className="adm-card-sub">
                  Пик свиданий — вечер 20:00–00:30 (до 965 визитов/час в пятницу и субботу)
                </p>
                <div className="adm-spark-wrap">
                  <svg
                    className="adm-spark-svg"
                    viewBox="0 0 520 120"
                    preserveAspectRatio="none"
                    role="img"
                    aria-label="График трафика по часам"
                  >
                    <defs>
                      <linearGradient id="admSparkGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#c084fc" />
                        <stop offset="55%" stopColor="#f472b6" />
                        <stop offset="100%" stopColor="#e8a87c" />
                      </linearGradient>
                    </defs>
                    <polyline
                      fill="none"
                      stroke="url(#admSparkGrad)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={sparkPoints}
                    />
                  </svg>
                  <div className="adm-spark-labels">
                    <span>00:00</span>
                    <span>06:00</span>
                    <span>12:00</span>
                    <span>18:00</span>
                    <span>22:00 (пик)</span>
                    <span>23:59</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="adm-card">
              <h2>Лента живых событий (Live Feed · localStorage)</h2>
              <p className="adm-card-sub">
                Твои реальные клики, переходы, скролл и смены куки появляются сверху мгновенно. События до согласия в EU/VPN помечены как Consent-gated.
              </p>
              <div className="adm-feed-list">
                {liveEvents.length === 0 ? (
                  <div className="adm-feed-item">
                    <span>Пока нет событий — кликни по любой вкладке или кнопке!</span>
                  </div>
                ) : (
                  liveEvents.slice(0, 10).map((ev) => (
                    <div key={ev.id} className="adm-feed-item">
                      <div>
                        <span className="adm-pill adm-pill--live">LIVE</span>{' '}
                        <strong className="adm-mono">{ev.type}</strong>{' '}
                        <span style={{ color: '#bfb5cc' }}>{ev.path}</span>
                        {ev.payload.label ? (
                          <span style={{ color: '#e8a87c' }}> · «{String(ev.payload.label)}»</span>
                        ) : null}
                      </div>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span className="adm-pill adm-pill--demo">{ev.geoBucket}</span>
                        <span
                          className={
                            'adm-pill ' + (ev.consentGated ? 'adm-pill--warn' : 'adm-pill--ok')
                          }
                        >
                          {ev.consentGated ? 'Consent-gated' : 'Sent'}
                        </span>
                        <span className="adm-mono" style={{ color: '#9e94ad' }}>
                          {ev.timestamp.slice(11, 19)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}

        {/* TAB 2: FUNNEL & DROP-OFFS */}
        {tab === 'funnel' && (
          <>
            <section className="adm-card" style={{ marginBottom: '16px' }}>
              <h2>Воронка пары: от захода до оплаты</h2>
              <p className="adm-card-sub">
                6 ключевых шагов YesYes — видно, где теряются пары и какая конверсия в оплату
              </p>
              <div className="adm-funnel">
                {DEMO_FUNNEL.map((item, idx) => {
                  const total = DEMO_FUNNEL[0].count;
                  const pctOfTotal = Math.round((item.count / total) * 1000) / 10;
                  const prev = idx > 0 ? DEMO_FUNNEL[idx - 1].count : item.count;
                  const dropPct = idx > 0 ? Math.round(((prev - item.count) / prev) * 100) : 0;
                  return (
                    <div key={item.step} className="adm-funnel-row">
                      <strong style={{ fontSize: '13px' }}>{item.step}</strong>
                      <div className="adm-funnel-track">
                        <div className="adm-funnel-fill" style={{ width: Math.max(8, pctOfTotal) + '%' }}>
                          {pctOfTotal}%
                        </div>
                      </div>
                      <div className="adm-funnel-meta">
                        <strong>{item.count.toLocaleString('ru-RU')}</strong>
                        {idx > 0 && (
                          <span style={{ color: '#fca5a5', marginLeft: '6px' }}>−{dropPct}%</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="adm-card">
              <h2>Где закрывают сайт (Exit Screens)</h2>
              <p className="adm-card-sub">
                Точный экран ухода, медианное время до закрытия вкладки (visibilitychange / pagehide) и гипотеза исправления
              </p>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Экран / Путь</th>
                      <th>Уходы (%)</th>
                      <th>Медиана</th>
                      <th>Диагноз и действие</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEMO_EXITS.map((ex) => (
                      <tr key={ex.screen}>
                        <td className="adm-mono">{ex.screen}</td>
                        <td>
                          <span className={'adm-pill adm-pill--' + ex.severity}>{ex.dropPct}%</span>
                        </td>
                        <td>{ex.medianSec} сек</td>
                        <td>{ex.diagnosis}</td>
                      </tr>
                    ))}
                    {liveExits.slice(0, 5).map((le) => (
                      <tr key={le.id}>
                        <td className="adm-mono">
                          <span className="adm-pill adm-pill--live">LIVE</span>{' '}
                          {String(le.payload.last_path || le.path)}
                        </td>
                        <td>
                          <span className="adm-pill adm-pill--demo">
                            Скролл {String(le.payload.max_scroll_pct || 0)}%
                          </span>
                        </td>
                        <td>{Math.round(Number(le.payload.duration_ms || 0) / 1000)} сек</td>
                        <td>Событие {String(le.payload.trigger || 'page_exit')} в твоей сессии</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {/* TAB 3: CLICKS & A/B TESTS */}
        {tab === 'ab' && (
          <>
            <section className="adm-card" style={{ marginBottom: '16px' }}>
              <h2>A/B-тест 3 лендингов: /v/warm vs /v/noir vs /v/play</h2>
              <p className="adm-card-sub">
                Сравнение по визитам, CTR главной кнопки, старту анкеты и финальной оплате
              </p>
              <div className="adm-ab-grid">
                {DEMO_AB.map((v) => (
                  <article key={v.path} className={'adm-ab-card ' + (v.winner ? 'is-winner' : '')}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
                      <strong>{v.name}</strong>
                      {v.winner && <span className="adm-pill adm-pill--ok">★ {v.winner}</span>}
                    </div>
                    <div className="adm-mono" style={{ color: '#e8a87c', marginBottom: '10px' }}>
                      {v.path}
                    </div>
                    <div className="adm-ab-stat">
                      <span>Визиты</span>
                      <strong>{v.visits.toLocaleString('ru-RU')}</strong>
                    </div>
                    <div className="adm-ab-stat">
                      <span>CTA CTR</span>
                      <strong>{v.ctr}</strong>
                    </div>
                    <div className="adm-ab-stat">
                      <span>Старт анкеты</span>
                      <strong>{v.surveyStart}</strong>
                    </div>
                    <div className="adm-ab-stat">
                      <span>Оплата (Paid)</span>
                      <strong>{v.paidConv}</strong>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="adm-grid-2">
              <div className="adm-card">
                <h2>Тепловая карта топ-10 кликов</h2>
                <p className="adm-card-sub">Самые нажимаемые кнопки на сайте (демо + твои живые клики)</p>
                {mergedHeatmap.length === 0 ? (
                  <p className="adm-card-sub">В режиме Live пока нет кликов — нажми любую кнопку!</p>
                ) : (
                  mergedHeatmap.map((h) => (
                    <div key={h.label} className="adm-heat-row">
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {h.label}
                      </span>
                      <div className="adm-heat-bar-wrap">
                        <div
                          className="adm-heat-bar"
                          style={{ width: Math.max(4, Math.round((h.clicks / maxHeat) * 100)) + '%' }}
                        />
                      </div>
                      <strong style={{ textAlign: 'right' }}>{h.clicks}</strong>
                    </div>
                  ))
                )}
              </div>

              <div className="adm-card">
                <h2>Живой лог кликов (localStorage)</h2>
                <p className="adm-card-sub">
                  Отслеживаются обычные клики (cta_click) и rage_click (3+ быстрых нажатия в одну точку)
                </p>
                <div className="adm-feed-list">
                  {liveClicks.length === 0 ? (
                    <div className="adm-feed-item">Кликни по кнопкам — они сразу появятся здесь.</div>
                  ) : (
                    liveClicks.slice(0, 10).map((c) => (
                      <div key={c.id} className="adm-feed-item">
                        <div>
                          <span
                            className={
                              'adm-pill ' + (c.type === 'rage_click' ? 'adm-pill--bad' : 'adm-pill--live')
                            }
                          >
                            {c.type}
                          </span>{' '}
                          <strong>{String(c.payload.label || c.payload.element_id)}</strong>
                        </div>
                        <span className="adm-mono" style={{ color: '#9e94ad' }}>
                          {c.timestamp.slice(11, 19)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          </>
        )}

        {/* TAB 4: COOKIE COMPLIANCE LAB */}
        {tab === 'cookies' && (
          <>
            <section className="adm-card" style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '10px', marginBottom: '10px' }}>
                <div>
                  <h2>Лаборатория куки-баннера (5 юрисдикций)</h2>
                  <p className="adm-card-sub" style={{ marginBottom: 0 }}>
                    Нажми на любой регион, чтобы мгновенно переключить правовой режим и открыть живой баннер
                  </p>
                </div>
                <button
                  type="button"
                  className="adm-btn adm-btn--rose"
                  data-track="cookie_lab_reopen"
                  onClick={() => requestOpenCookieBanner(activeRegion)}
                >
                  🍪 Открыть баннер заново
                </button>
              </div>

              <div className="adm-region-grid">
                {REGION_TESTERS.map((r) => (
                  <button
                    key={r.mode}
                    type="button"
                    className={'adm-region-btn ' + (activeRegion === r.mode ? 'is-active' : '')}
                    data-track={'cookie_test_' + r.mode}
                    onClick={() => handleSwitchCookieRegion(r.mode, true)}
                  >
                    <strong>{r.title}</strong>
                    <span>{r.sub}</span>
                  </button>
                ))}
              </div>

              <h3 style={{ margin: '0 0 10px', fontSize: '14px' }}>
                Статус скриптов прямо сейчас (режим: {activeRegion})
              </h3>
              <div className="adm-gate-grid">
                {(
                  [
                    { name: 'Necessary (Сессия / Комната)', st: scriptGate.necessary },
                    { name: 'PostHog EU (Франкфурт)', st: scriptGate.posthogEu },
                    { name: 'Яндекс.Метрика (только РФ/РБ)', st: scriptGate.yandexMetrika },
                    { name: 'Supabase Events (analytics_events)', st: scriptGate.supabase },
                  ] as const
                ).map((item) => (
                  <div key={item.name} className="adm-gate-item">
                    <div className="adm-gate-top">
                      <strong style={{ fontSize: '13px' }}>{item.name}</strong>
                      <span className={'adm-pill ' + (item.st.allowed ? 'adm-pill--ok' : 'adm-pill--bad')}>
                        {item.st.allowed ? 'РАЗРЕШЁН' : 'ЗАБЛОКИРОВАН'}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#a99fba' }}>{item.st.reasonRu}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="adm-grid-2">
              <div className="adm-card">
                <h2>Процент согласия по регионам (Consent Rate)</h2>
                <p className="adm-card-sub">Ожидаемый opt-in при честном баннере без dark patterns</p>
                {DEMO_CONSENT_RATES.map((cr) => (
                  <div key={cr.mode} style={{ marginBottom: '11px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '4px' }}>
                      <strong>{cr.label}</strong>
                      <span>{cr.optInPct}%</span>
                    </div>
                    <div className="adm-heat-bar-wrap">
                      <div className="adm-heat-bar" style={{ width: cr.optInPct + '%' }} />
                    </div>
                    <div style={{ fontSize: '11px', color: '#9e94ad', marginTop: '3px' }}>{cr.note}</div>
                  </div>
                ))}
              </div>

              <div className="adm-card">
                <h2>Аудит-лог согласий (consent_logs)</h2>
                <p className="adm-card-sub">
                  Доказательство согласия для GDPR / НЦЗПД (хранится в localStorage → таблица consent_logs в Supabase)
                </p>
                <div className="adm-table-wrap">
                  <table className="adm-table" style={{ minWidth: '420px' }}>
                    <thead>
                      <tr>
                        <th>Время</th>
                        <th>Регион</th>
                        <th>Действие</th>
                        <th>Аналитика / Марк.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {consentLogs.length === 0 ? (
                        <tr>
                          <td colSpan={4} style={{ color: '#a99fba' }}>
                            Нажми «Принять» или «Отказаться» в куки-баннере, чтобы записать первую строку аудита.
                          </td>
                        </tr>
                      ) : (
                        consentLogs.slice(0, 8).map((log) => (
                          <tr key={log.id}>
                            <td className="adm-mono">{log.timestamp.slice(11, 19)}</td>
                            <td>
                              <span className="adm-pill adm-pill--demo">{log.regionMode}</span>
                            </td>
                            <td className="adm-mono">{log.action}</td>
                            <td>
                              <span className={'adm-pill ' + (log.analytics ? 'adm-pill--ok' : 'adm-pill--bad')}>
                                A: {log.analytics ? 'ON' : 'OFF'}
                              </span>{' '}
                              <span className={'adm-pill ' + (log.marketing ? 'adm-pill--ok' : 'adm-pill--demo')}>
                                M: {log.marketing ? 'ON' : 'OFF'}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}

        {/* TAB 5: ACCESS CODES & B2B PARTNERS */}
        {tab === 'revenue' && (
          <>
            <section className="adm-card" style={{ marginBottom: '16px' }}>
              <h2>Генератор промокодов и кодов доступа</h2>
              <p className="adm-card-sub">
                Создаёт реальные коды формата YES-CAMPAIGN-XXXX, сохраняет в localStorage и копирует в 1 тап
              </p>
              <form className="adm-code-form" onSubmit={handleGenerateCode}>
                <div className="adm-field">
                  <label htmlFor="adm-campaign">Кампания / Префикс</label>
                  <input
                    id="adm-campaign"
                    type="text"
                    value={codeCampaign}
                    onChange={(e) => setCodeCampaign(e.target.value)}
                    placeholder="VALENTINE"
                  />
                </div>
                <div className="adm-field">
                  <label htmlFor="adm-tier">Тариф / Пакет</label>
                  <select id="adm-tier" value={codeTier} onChange={(e) => setCodeTier(e.target.value)}>
                    <option value="Вечер вдвоём (390 ₽)">Вечер вдвоём (390 ₽)</option>
                    <option value="Pro 30 дней (690 ₽)">Pro 30 дней (690 ₽)</option>
                    <option value="VIP Подарок (1 490 ₽)">VIP Подарок (1 490 ₽)</option>
                    <option value="VIP Отель · 7 дней">VIP Отель · 7 дней</option>
                  </select>
                </div>
                <div className="adm-field">
                  <label htmlFor="adm-uses">Лимит активаций</label>
                  <select
                    id="adm-uses"
                    value={codeMaxUses}
                    onChange={(e) => setCodeMaxUses(e.target.value)}
                  >
                    <option value="1">1 (личный подарок)</option>
                    <option value="10">10</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                    <option value="∞">∞ (безлимит)</option>
                  </select>
                </div>
                <button type="submit" className="adm-btn adm-btn--rose" style={{ height: '38px', justifyContent: 'center' }}>
                  + Сгенерировать код
                </button>
              </form>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Код</th>
                      <th>Тариф</th>
                      <th>Активации</th>
                      <th>Статус</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {codes.map((c) => (
                      <tr key={c.code}>
                        <td className="adm-mono" style={{ color: '#f2c09d', fontWeight: 700 }}>
                          {c.code}
                        </td>
                        <td>{c.tier}</td>
                        <td>
                          {c.used} / {c.maxUses}
                        </td>
                        <td>
                          <span className={'adm-pill ' + (c.active ? 'adm-pill--ok' : 'adm-pill--bad')}>
                            {c.active ? 'Активен' : 'Отозван'}
                          </span>
                        </td>
                        <td style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="adm-btn"
                            onClick={() => handleCopyCode(c.code)}
                          >
                            {copiedCode === c.code ? 'Скопировано ✓' : 'Копировать'}
                          </button>
                          <button
                            type="button"
                            className="adm-btn"
                            onClick={() => handleToggleCode(c.code)}
                          >
                            {c.active ? 'Отозвать' : 'Включить'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="adm-card">
              <h2>B2B-партнёры: отели, глэмпинги и блогеры (30% RevShare)</h2>
              <p className="adm-card-sub">
                Атрибуция по параметру ?ref=... — сканы QR-тейблтентов, оплаты и начисление партнёрских выплат
              </p>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Ref-метка</th>
                      <th>Партнёр</th>
                      <th>Сканы</th>
                      <th>Оплаты</th>
                      <th>Выручка</th>
                      <th>Выплата (30%)</th>
                      <th>Статус</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEMO_PARTNERS.map((p) => (
                      <tr key={p.ref}>
                        <td className="adm-mono" style={{ color: '#e8a87c' }}>
                          {p.ref}
                        </td>
                        <td>
                          <strong>{p.partner}</strong>
                          <div style={{ fontSize: '11px', color: '#9e94ad' }}>{p.type}</div>
                        </td>
                        <td>{p.scans}</td>
                        <td>{p.paid}</td>
                        <td>{p.gross}</td>
                        <td style={{ color: '#6ee7b7', fontWeight: 700 }}>{p.payout}</td>
                        <td>
                          <span className="adm-pill adm-pill--ok">{p.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
