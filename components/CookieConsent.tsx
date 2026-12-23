'use client';

import './cookie-consent.css';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { COOKIE_UI, cookieCopy, detectCookieLang, type CookieLang } from './cookie-copy';
import { useVariantGeo } from '../lib/use-variant-geo';
import {
  CONSENT_EVENT_NAME,
  OPEN_BANNER_EVENT_NAME,
  detectGpcSignal,
  getDefaultConsentForRegion,
  initClientTracker,
  loadConsentState,
  resolveCookieRegion,
  saveConsentState,
  type CookieConsentState,
  type CookieRegionMode,
} from '../lib/analytics';

export function CookieConsent({ previewRegion }: { previewRegion?: CookieRegionMode } = {}) {
  const pathname = usePathname();
  const geo = useVariantGeo();
  const [mounted, setMounted] = useState(false);
  const [uiLang, setUiLang] = useState<CookieLang>('en');
  const [consent, setConsent] = useState<CookieConsentState>(() => getDefaultConsentForRegion('EU'));
  const [bannerOpen, setBannerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gpc, setGpc] = useState(false);

  const [draftAnalytics, setDraftAnalytics] = useState(false);
  const [draftMarketing, setDraftMarketing] = useState(false);
  const [draftPreferences, setDraftPreferences] = useState(false);
  const [inGame, setInGame] = useState(false);
  const userOpenedRef = useRef(false);

  // Public site always uses the real detected region (region previews live only in the hidden /admin/).
  const activeRegion = useMemo(() => previewRegion ?? resolveCookieRegion(geo.decision, null), [geo.decision, previewRegion]);

  const regionRef = useRef<CookieRegionMode>(activeRegion);
  regionRef.current = activeRegion;

  useEffect(() => {
    setMounted(true);
    setUiLang(detectCookieLang());
    setGpc(detectGpcSignal());
    const initialRegion = resolveCookieRegion(geo.decision, null);
    const loaded = loadConsentState(initialRegion);
    setConsent(loaded);
    setDraftAnalytics(loaded.analytics);
    setDraftMarketing(loaded.marketing);
    setDraftPreferences(loaded.preferences);
    if (previewRegion) {
      setBannerOpen(true);
      return;
    }
    const isRoomJoin =
      typeof window !== 'undefined' &&
      (window.location.search.includes('room=') || window.location.hash.includes('join='));
    if (!loaded.decided && !isRoomJoin) {
      setBannerOpen(true);
    }

    const onOpenBanner = (ev: Event) => {
      setSettingsOpen(false);
      setBannerOpen(true);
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
    window.addEventListener(CONSENT_EVENT_NAME, onConsentChanged);
    return () => {
      window.removeEventListener(OPEN_BANNER_EVENT_NAME, onOpenBanner);
      window.removeEventListener(CONSENT_EVENT_NAME, onConsentChanged);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mounted || previewRegion) return;
    const cleanup = initClientTracker(() => regionRef.current);
    return cleanup;
  }, [mounted, pathname, previewRegion]);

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


  // While a couple is inside the game flow (levels, room/QR, survey, cards) an undecided banner
  // collapses to the compact pill so it never covers the QR code, join button or game controls.
  useEffect(() => {
    if (!mounted || previewRegion) return;
    const compute = () => {
      const sp = new URLSearchParams(window.location.search);
      const h = window.location.hash;
      const join = sp.has('room') || sp.has('join') || h.indexOf('#join=') === 0;
      const active = document.querySelector('main .view.active');
      const inFlow = !!active && active.id !== 'v-home';
      setInGame(join || inFlow || document.body.classList.contains('inroom'));
    };
    compute();
    const mo = new MutationObserver(compute);
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
    window.addEventListener('hashchange', compute);
    window.addEventListener('popstate', compute);
    return () => {
      mo.disconnect();
      window.removeEventListener('hashchange', compute);
      window.removeEventListener('popstate', compute);
    };
  }, [mounted, pathname, previewRegion]);

  if (!mounted) return null;

  const copy = cookieCopy(activeRegion, uiLang);
  const ui = COOKIE_UI[uiLang];

  const previewOnly = Boolean(previewRegion);
  const handleAcceptAll = () => {
    if (previewOnly) {
      setBannerOpen(true);
      setSettingsOpen(false);
      return;
    }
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
    userOpenedRef.current = false;
    setSettingsOpen(false);
  };

  const handleRejectNonEssential = () => {
    if (previewOnly) {
      setSettingsOpen(false);
      return;
    }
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
    userOpenedRef.current = false;
    setSettingsOpen(false);
  };

  const handleCcpaOptOut = () => {
    if (previewOnly) {
      setSettingsOpen(false);
      return;
    }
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
    userOpenedRef.current = false;
    setSettingsOpen(false);
  };

  const handleSaveCustom = () => {
    if (previewOnly) {
      setSettingsOpen(false);
      return;
    }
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
    userOpenedRef.current = false;
    setSettingsOpen(false);
  };

  const openSettings = () => {
    setDraftAnalytics(consent.analytics);
    setDraftMarketing(consent.marketing);
    setDraftPreferences(consent.preferences);
    setSettingsOpen((v) => !v);
  };

  const collapsed = !bannerOpen || (inGame && !consent.decided && !userOpenedRef.current);
  if (collapsed && !previewRegion) {
    return (
      <button
        type="button"
        className="yy-cookie-reopen"
        data-track="cookie_reopen_pill"
        onClick={() => {
          userOpenedRef.current = true;
          setSettingsOpen(false);
          setBannerOpen(true);
        }}
        title={ui.reopen}
        aria-label={ui.reopen}
      >
        <span aria-hidden="true">🍪</span>
        <span className="yy-cookie-reopen-label">{ui.reopen}</span>
      </button>
    );
  }

  return (
    <aside
      className={'yy-cookie-banner' + (previewRegion ? ' yy-cookie-banner--preview' : '')}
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
          aria-label={ui.close}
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
              <strong>{ui.necessary}</strong>
              <span>{ui.necessaryDesc}</span>
            </div>
            <input type="checkbox" checked disabled readOnly />
          </label>
          <label className="yy-cookie-row">
            <div>
              <strong>{ui.analytics}</strong>
              <span>{ui.analyticsDesc}</span>
            </div>
            <input
              type="checkbox"
              checked={draftAnalytics}
              onChange={(e) => setDraftAnalytics(e.target.checked)}
            />
          </label>
          <label className="yy-cookie-row">
            <div>
              <strong>{ui.marketing}</strong>
              <span>{ui.marketingDesc}</span>
            </div>
            <input
              type="checkbox"
              checked={draftMarketing}
              onChange={(e) => setDraftMarketing(e.target.checked)}
            />
          </label>
          <label className="yy-cookie-row">
            <div>
              <strong>{ui.preferences}</strong>
              <span>{ui.preferencesDesc}</span>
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
              {ui.save}
            </button>
            <button
              type="button"
              className="yy-cookie-btn yy-cookie-btn--ghost"
              onClick={() => setSettingsOpen(false)}
            >
              {ui.back}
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

    </aside>
  );
}
