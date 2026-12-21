'use client';

import './cookie-consent.css';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useVariantGeo } from '../lib/use-variant-geo';
import {
  CONSENT_EVENT_NAME,
  OPEN_BANNER_EVENT_NAME,
  REGION_OVERRIDE_EVENT_NAME,
  detectGpcSignal,
  getDefaultConsentForRegion,
  initClientTracker,
  loadConsentState,
  loadRegionOverride,
  resolveCookieRegion,
  saveConsentState,
  setRegionOverride,
  type CookieConsentState,
  type CookieRegionMode,
} from '../lib/analytics';

interface RegionCopy {
  flag: string;
  badge: string;
  lawTag: string;
  title: string;
  body: string;
  extraNote?: string;
  acceptLabel: string;
  rejectLabel?: string;
  settingsLabel: string;
  ccpaOptOutLabel?: string;
  strictOptIn: boolean;
}

const REGION_COPY: Record<CookieRegionMode, RegionCopy> = {
  EU: {
    flag: '🇪🇺',
    badge: 'EU / UK · GDPR Opt-In',
    lawTag: 'ePrivacy + GDPR',
    title: 'Cookies & Privacy (18+)',
    body: 'Мы используем обязательные cookies для работы комнаты на 2 телефона. Аналитика (PostHog EU) и маркетинг полностью заблокированы, пока вы не дадите явное согласие.',
    extraNote: '18+ · Анонимная аналитика только после вашего выбора (Opt-In).',
    acceptLabel: 'Принять все',
    rejectLabel: 'Только необходимые',
    settingsLabel: 'Настроить',
    strictOptIn: true,
  },
  RU_DIRECT: {
    flag: '🇷🇺',
    badge: 'Россия · 152-ФЗ РФ',
    lawTag: '152-ФЗ + РКН',
    title: 'Файлы cookies и аналитика',
    body: 'Мы используем cookies и анонимную статистику, чтобы улучшать карточки и игру для пар. Продолжая пользоваться сайтом, вы соглашаетесь с Политикой конфиденциальности.',
    extraNote: 'Персональные данные не собираются · можно отключить аналитику в настройках.',
    acceptLabel: 'Понятно, принять',
    settingsLabel: 'Настроить',
    strictOptIn: false,
  },
  RU_VPN: {
    flag: '🛡️',
    badge: 'РФ через VPN · GDPR (RU)',
    lawTag: 'ЕС IP + RU язык',
    title: 'Настройки cookies и приватности (18+)',
    body: 'Вы зашли через европейский IP с русским языком браузера. По принципу наиболее строгого режима мы применяем защиту GDPR на русском: аналитика заблокирована до вашего согласия.',
    extraNote: '18+ · Защита и по законам ЕС, и на понятном языке · PostHog EU only.',
    acceptLabel: 'Принять все',
    rejectLabel: 'Только необходимые',
    settingsLabel: 'Настроить',
    strictOptIn: true,
  },
  BY: {
    flag: '🇧🇾',
    badge: 'Беларусь · Закон № 99-З',
    lawTag: 'НЦЗПД · 99-З',
    title: 'Согласие на cookies и передачу данных',
    body: 'Для аналитических и маркетинговых cookies требуется ваше согласие. Обработка статистики может включать трансграничную передачу обезличенных данных на серверы в ЕС (требование НЦЗПД).',
    extraNote: 'Вы можете отказаться — базовая игра и комнаты на 2 телефона будут работать полностью.',
    acceptLabel: 'Принять',
    rejectLabel: 'Отказаться',
    settingsLabel: 'Настроить',
    strictOptIn: true,
  },
  US: {
    flag: '🇺🇸',
    badge: 'USA · CCPA / CPRA',
    lawTag: 'Opt-Out + GPC',
    title: 'Your Privacy Choices (18+)',
    body: 'We use essential cookies for couple rooms and anonymous analytics to improve YesYes. Under California CCPA/CPRA you may opt out of analytics and marketing sharing at any time.',
    acceptLabel: 'OK, Got It',
    settingsLabel: 'Preferences',
    ccpaOptOutLabel: 'Do Not Sell or Share My Personal Information',
    strictOptIn: false,
  },
};

export function CookieConsent() {
  const pathname = usePathname();
  const geo = useVariantGeo();
  const [mounted, setMounted] = useState(false);
  const [regionOverride, setRegionOverrideState] = useState<CookieRegionMode | null>(null);
  const [consent, setConsent] = useState<CookieConsentState>(() => getDefaultConsentForRegion('EU'));
  const [bannerOpen, setBannerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gpc, setGpc] = useState(false);

  const [draftAnalytics, setDraftAnalytics] = useState(false);
  const [draftMarketing, setDraftMarketing] = useState(false);
  const [draftPreferences, setDraftPreferences] = useState(false);

  const activeRegion = useMemo(
    () => resolveCookieRegion(geo.decision, regionOverride),
    [geo.decision, regionOverride]
  );

  const regionRef = useRef<CookieRegionMode>(activeRegion);
  regionRef.current = activeRegion;

  useEffect(() => {
    setMounted(true);
    setGpc(detectGpcSignal());
    const savedOverride = loadRegionOverride();
    setRegionOverrideState(savedOverride);

    const initialRegion = resolveCookieRegion(geo.decision, savedOverride);
    const loaded = loadConsentState(initialRegion);
    setConsent(loaded);
    setDraftAnalytics(loaded.analytics);
    setDraftMarketing(loaded.marketing);
    setDraftPreferences(loaded.preferences);
    const isRoomJoin =
      typeof window !== 'undefined' &&
      (window.location.search.includes('room=') || window.location.hash.includes('join='));
    if (!loaded.decided && !isRoomJoin) {
      setBannerOpen(true);
    }

    const onOpenBanner = (ev: Event) => {
      const detail = (ev as CustomEvent<{ regionMode?: CookieRegionMode }>).detail;
      if (detail?.regionMode) {
        setRegionOverrideState(detail.regionMode);
      }
      setSettingsOpen(false);
      setBannerOpen(true);
    };

    const onRegionOverride = (ev: Event) => {
      const detail = (ev as CustomEvent<{ mode: CookieRegionMode | null }>).detail;
      setRegionOverrideState(detail?.mode ?? null);
    };

    const onConsentChanged = (ev: Event) => {
      const next = (ev as CustomEvent<CookieConsentState>).detail;
      if (next) {
        setConsent(next);
        setDraftAnalytics(next.analytics);
        setDraftMarketing(next.marketing);
        setDraftPreferences(next.preferences);
      }
    };

    window.addEventListener(OPEN_BANNER_EVENT_NAME, onOpenBanner);
    window.addEventListener(REGION_OVERRIDE_EVENT_NAME, onRegionOverride);
    window.addEventListener(CONSENT_EVENT_NAME, onConsentChanged);
    return () => {
      window.removeEventListener(OPEN_BANNER_EVENT_NAME, onOpenBanner);
      window.removeEventListener(REGION_OVERRIDE_EVENT_NAME, onRegionOverride);
      window.removeEventListener(CONSENT_EVENT_NAME, onConsentChanged);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const cleanup = initClientTracker(() => regionRef.current);
    return cleanup;
  }, [mounted, pathname]);

  useEffect(() => {
    if (!mounted) return;
    if (!consent.decided && consent.regionMode !== activeRegion) {
      const def = getDefaultConsentForRegion(activeRegion);
      setConsent(def);
      setDraftAnalytics(def.analytics);
      setDraftMarketing(def.marketing);
      setDraftPreferences(def.preferences);
    }
  }, [mounted, activeRegion, consent.decided, consent.regionMode]);

  if (!mounted) return null;

  const copy = REGION_COPY[activeRegion];

  const handleAcceptAll = () => {
    const saved = saveConsentState(
      {
        analytics: true,
        marketing: activeRegion !== 'RU_DIRECT',
        preferences: true,
        decided: true,
        regionMode: activeRegion,
      },
      activeRegion === 'RU_DIRECT' ? 'notice_ack' : 'accept_all'
    );
    setConsent(saved);
    setBannerOpen(false);
    setSettingsOpen(false);
  };

  const handleRejectNonEssential = () => {
    const saved = saveConsentState(
      {
        analytics: false,
        marketing: false,
        preferences: false,
        decided: true,
        regionMode: activeRegion,
      },
      'reject_non_essential'
    );
    setConsent(saved);
    setBannerOpen(false);
    setSettingsOpen(false);
  };

  const handleCcpaOptOut = () => {
    const saved = saveConsentState(
      {
        analytics: false,
        marketing: false,
        preferences: true,
        decided: true,
        regionMode: 'US',
      },
      'gpc_opt_out'
    );
    setConsent(saved);
    setBannerOpen(false);
    setSettingsOpen(false);
  };

  const handleSaveCustom = () => {
    const saved = saveConsentState(
      {
        analytics: draftAnalytics,
        marketing: draftMarketing,
        preferences: draftPreferences,
        decided: true,
        regionMode: activeRegion,
      },
      'save_custom'
    );
    setConsent(saved);
    setBannerOpen(false);
    setSettingsOpen(false);
  };

  const openSettings = () => {
    setDraftAnalytics(consent.analytics);
    setDraftMarketing(consent.marketing);
    setDraftPreferences(consent.preferences);
    setSettingsOpen((v) => !v);
  };

  if (!bannerOpen) {
    return (
      <button
        type="button"
        className="yy-cookie-reopen"
        data-track="cookie_reopen_pill"
        onClick={() => {
          setSettingsOpen(false);
          setBannerOpen(true);
        }}
        title="Настройки cookies / Режим региона"
        aria-label="Открыть настройки cookies"
      >
        <span aria-hidden="true">🍪</span>
        <span className="yy-cookie-reopen-label">Куки · {activeRegion}</span>
      </button>
    );
  }

  return (
    <aside
      className="yy-cookie-banner"
      role="dialog"
      aria-modal="false"
      aria-label="Cookie Consent"
      data-region={activeRegion}
    >
      <div className="yy-cookie-head">
        <div className="yy-cookie-badges">
          <span className="yy-cookie-badge">
            <span aria-hidden="true">{copy.flag}</span> {copy.badge}
          </span>
          <span className="yy-cookie-law">{copy.lawTag}</span>
          {activeRegion === 'US' && (
            <span className={'yy-cookie-gpc ' + (gpc ? 'is-on' : '')}>
              GPC: {gpc ? 'ON (Auto Opt-Out)' : 'OFF'}
            </span>
          )}
        </div>
        <button
          type="button"
          className="yy-cookie-x"
          aria-label="Свернуть баннер"
          onClick={() => setBannerOpen(false)}
        >
          ×
        </button>
      </div>

      <h3 className="yy-cookie-title">{copy.title}</h3>
      <p className="yy-cookie-body">{copy.body}</p>
      {copy.extraNote && <p className="yy-cookie-note">{copy.extraNote}</p>}

      {settingsOpen && (
        <div className="yy-cookie-settings">
          <label className="yy-cookie-row is-locked">
            <div>
              <strong>Обязательные (Necessary)</strong>
              <span>Состояние игры, язык, выбор куки</span>
            </div>
            <input type="checkbox" checked disabled readOnly />
          </label>
          <label className="yy-cookie-row">
            <div>
              <strong>Аналитика (Analytics)</strong>
              <span>PostHog EU / Supabase / Метрика (РФ/РБ)</span>
            </div>
            <input
              type="checkbox"
              checked={draftAnalytics}
              onChange={(e) => setDraftAnalytics(e.target.checked)}
            />
          </label>
          <label className="yy-cookie-row">
            <div>
              <strong>Маркетинг (Marketing)</strong>
              <span>UTM-атрибуция, промокоды, B2B-партнёры</span>
            </div>
            <input
              type="checkbox"
              checked={draftMarketing}
              onChange={(e) => setDraftMarketing(e.target.checked)}
            />
          </label>
          <label className="yy-cookie-row">
            <div>
              <strong>Персонализация (Preferences)</strong>
              <span>Запоминание уровня откровенности и темы</span>
            </div>
            <input
              type="checkbox"
              checked={draftPreferences}
              onChange={(e) => setDraftPreferences(e.target.checked)}
            />
          </label>
        </div>
      )}

      <div className={'yy-cookie-actions ' + (copy.strictOptIn ? 'is-equal' : '')}>
        {settingsOpen ? (
          <>
            <button
              type="button"
              className="yy-cookie-btn yy-cookie-btn--primary"
              data-track="cookie_save_custom"
              onClick={handleSaveCustom}
            >
              Сохранить выбор
            </button>
            <button
              type="button"
              className="yy-cookie-btn yy-cookie-btn--ghost"
              onClick={() => setSettingsOpen(false)}
            >
              Назад
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="yy-cookie-btn yy-cookie-btn--primary"
              data-track="cookie_accept_all"
              onClick={handleAcceptAll}
            >
              {copy.acceptLabel}
            </button>
            {copy.rejectLabel && (
              <button
                type="button"
                className={
                  'yy-cookie-btn ' +
                  (copy.strictOptIn ? 'yy-cookie-btn--equal' : 'yy-cookie-btn--ghost')
                }
                data-track="cookie_reject"
                onClick={handleRejectNonEssential}
              >
                {copy.rejectLabel}
              </button>
            )}
            <button
              type="button"
              className="yy-cookie-btn yy-cookie-btn--ghost"
              data-track="cookie_settings_toggle"
              onClick={openSettings}
            >
              {copy.settingsLabel}
            </button>
          </>
        )}
      </div>

      {copy.ccpaOptOutLabel && !settingsOpen && (
        <button
          type="button"
          className="yy-cookie-ccpa-link"
          data-track="cookie_ccpa_opt_out"
          onClick={handleCcpaOptOut}
        >
          {copy.ccpaOptOutLabel}
        </button>
      )}

      <div className="yy-cookie-quick-regions" aria-label="Тест режима региона">
        <span>Режим:</span>
        {(['EU', 'RU_DIRECT', 'RU_VPN', 'BY', 'US'] as CookieRegionMode[]).map((m) => (
          <button
            key={m}
            type="button"
            className={activeRegion === m ? 'is-on' : ''}
            onClick={() => setRegionOverride(m)}
          >
            {m === 'RU_DIRECT' ? 'RU' : m === 'RU_VPN' ? 'RU·VPN' : m}
          </button>
        ))}
      </div>
    </aside>
  );
}
