'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { VariantGeoState } from '../../lib/use-variant-geo';
import type { PresetId } from '../../lib/geo-vpn';

const PRESETS: { id: PresetId; labelRu: string; labelEn: string; sub: string }[] = [
  { id: 'live', labelRu: 'Реальный браузер', labelEn: 'Live browser', sub: 'Auto' },
  { id: 'ru_vpn_nl', labelRu: 'РФ через VPN (NL)', labelEn: 'RU via VPN (NL)', sub: 'IP: NL · TZ: MSK' },
  { id: 'eu_berlin', labelRu: 'Европа (Берлин)', labelEn: 'Europe (Berlin)', sub: 'IP: DE · EN/EUR' },
  { id: 'by_minsk', labelRu: 'Беларусь (Минск)', labelEn: 'Belarus (Minsk)', sub: 'IP: BY · RU/₽/€' },
];

export function GeoVpnTester({ geo }: { geo: VariantGeoState }) {
  const [open, setOpen] = useState(false);
  const { decision, presetId, setPresetId, ipLoading } = geo;
  const isRu = geo.lang === 'ru';

  const regionBadge =
    decision.likelyRealRegion === 'RU'
      ? decision.vpnSuspected
        ? 'RU · VPN'
        : 'RU'
      : decision.likelyRealRegion === 'BY_CIS'
      ? decision.vpnSuspected
        ? 'BY/CIS · VPN'
        : 'BY / CIS'
      : 'EU / Global';

  return (
    <div className="gv-float" role="region" aria-label="Geo & VPN Simulator">
      {open && (
        <div className="gv-drawer">
          <div className="gv-drawer-head">
            <div>
              <div className="gv-drawer-eyebrow">
                {isRu ? 'Тест-панель для Жени · Geo + VPN' : 'Test panel · Geo + VPN'}
              </div>
              <div className="gv-drawer-title">
                {isRu ? 'Детектор региона и оплаты' : 'Region & Payment Detector'}
              </div>
            </div>
            <button
              type="button"
              className="gv-close"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <div className="gv-presets" role="group" aria-label="Simulation presets">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`gv-preset ${presetId === p.id ? 'is-active' : ''}`}
                onClick={() => setPresetId(p.id)}
              >
                <span className="gv-preset-name">{isRu ? p.labelRu : p.labelEn}</span>
                <span className="gv-preset-sub">{p.sub}</span>
              </button>
            ))}
          </div>

          <div className="gv-diag">
            <div className="gv-diag-row">
              <span>{isRu ? 'Определён регион' : 'Detected region'}</span>
              <strong>
                {regionBadge} ({decision.recommendedCurrency === 'RUB' ? '₽ RUB' : '€ EUR'})
              </strong>
            </div>
            <div className="gv-diag-row">
              <span>IP Geo</span>
              <span>
                {ipLoading
                  ? '...'
                  : decision.signals.ipCountryCode
                  ? `${decision.signals.ipCountryCode} · ${decision.signals.ipCity || decision.signals.ipCountryName || ''}`
                  : 'Fallback (browser only)'}
              </span>
            </div>
            <div className="gv-diag-row">
              <span>Timezone</span>
              <span>{decision.signals.browserTimeZone}</span>
            </div>
            <div className="gv-diag-row">
              <span>Browser Lang</span>
              <span>{decision.signals.languages.slice(0, 3).join(', ')}</span>
            </div>
            <div className="gv-diag-reason">
              {isRu ? decision.reasonRu : decision.reasonEn}
            </div>
            <div className="gv-diag-rails">
              {(isRu ? decision.recommendedPaymentRailsRu : decision.recommendedPaymentRailsEn).map((r) => (
                <span key={r} className="gv-rail-chip">
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        className={`gv-pill ${decision.vpnSuspected ? 'is-vpn' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="gv-dot" />
        <span className="gv-pill-text">
          {regionBadge} · {geo.currency === 'RUB' ? '₽' : '€'}
        </span>
        <span className="gv-pill-hint">{open ? '▼' : 'Geo/VPN'}</span>
      </button>
    </div>
  );
}

export function VariantTopBar({
  geo,
  theme,
  current,
}: {
  geo: VariantGeoState;
  theme: 'hub' | 'warm' | 'noir' | 'play';
  current: 'hub' | 'warm' | 'noir' | 'play';
}) {
  const isRu = geo.lang === 'ru';
  return (
    <header className={`v-topbar v-topbar--${theme}`}>
      <div className="v-topbar-inner">
        <div className="v-brand-group">
          <Link href="/v/" className="v-brand">
            <span className="v-brand-mark">YY</span>
            <span>YesYes</span>
          </Link>
          {current !== 'hub' && (
            <Link href="/v/" className="v-back-hub">
              ← {isRu ? 'Все варианты' : 'All variants'}
            </Link>
          )}
        </div>

        <div className="v-controls">
          <div className="v-seg" role="group" aria-label="Language">
            <button
              type="button"
              className={geo.lang === 'ru' ? 'is-on' : ''}
              onClick={() => geo.setLang('ru')}
            >
              RU
            </button>
            <button
              type="button"
              className={geo.lang === 'en' ? 'is-on' : ''}
              onClick={() => geo.setLang('en')}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            className="v-curr-btn"
            onClick={() => geo.setCurrency(geo.currency === 'RUB' ? 'EUR' : 'RUB')}
            title={isRu ? 'Переключить валюту оплаты' : 'Switch payment currency'}
          >
            {geo.currency === 'RUB'
              ? isRu
                ? '₽ Карты РФ / СБП'
                : '₽ RU Cards / SBP'
              : isRu
              ? '€ International Card'
              : '€ International Card'}
          </button>
        </div>
      </div>
    </header>
  );
}

export function AdaptivePricingStrip({
  geo,
  tone,
}: {
  geo: VariantGeoState;
  tone: 'warm' | 'noir' | 'play';
}) {
  const isRu = geo.lang === 'ru';
  const isRub = geo.currency === 'RUB';
  const rails = isRub
    ? isRu
      ? ['СБП / карты РФ (МИР, Visa, MC)', 'Telegram Stars', 'Lava.top']
      : ['SBP / RU Cards', 'Telegram Stars', 'Lava.top']
    : isRu
    ? ['Visa / Mastercard (€)', 'Apple Pay / Google Pay', 'Telegram Stars']
    : ['Visa / Mastercard (€)', 'Apple Pay / Google Pay', 'Telegram Stars'];

  return (
    <section className={`v-pricing v-pricing--${tone}`}>
      <div className="v-pricing-head">
        <span className="v-eyebrow">
          {isRu ? 'Доступ и оплата' : 'Access & Pricing'}
        </span>
        <h2>
          {isRu
            ? 'Сейчас всё бесплатно — набираем пары, потом откроем тематические колоды'
            : '100% free today — special decks coming in Phase 2'}
        </h2>
        <div className="v-curr-switch-inline">
          <button
            type="button"
            className={isRub ? 'is-on' : ''}
            onClick={() => geo.setCurrency('RUB')}
          >
            ₽ {isRu ? 'Карты РФ / СБП' : 'RU Cards / SBP'}
          </button>
          <button
            type="button"
            className={!isRub ? 'is-on' : ''}
            onClick={() => geo.setCurrency('EUR')}
          >
            € {isRu ? 'International Card' : 'International Card'}
          </button>
        </div>
      </div>

      <div className="v-pricing-grid">
        <div className="v-price-card is-free">
          <div className="v-price-badge">{isRu ? 'Фаза 1 · Сейчас' : 'Phase 1 · Live now'}</div>
          <h3>{isRu ? 'Базовая игра для пары' : 'Full Couples Game'}</h3>
          <div className="v-price-num">{isRub ? '0 ₽' : '€0'}</div>
          <p>
            {isRu
              ? 'Все 340 карточек (Нежно, Тепло, Горячо, Смело), тайный опрос и игра на двух телефонах без регистрации.'
              : 'All 340 cards across 4 levels, private desire survey, and two-phone rooms with zero signup.'}
          </p>
        </div>

        <div className="v-price-card is-pro">
          <div className="v-price-badge">{isRu ? 'Фаза 2 · К 14 февраля' : 'Phase 2 · Valentine’s'}</div>
          <h3>{isRu ? 'Пакеты «Вечер вдвоём» + Pro' : 'Date-Night Packs + Plus'}</h3>
          <div className="v-price-num">
            {isRub ? '390 ₽' : '€4.99'}
            <span>{isRu ? ' / разово за пак' : ' / one-time pack'}</span>
          </div>
          <p>
            {isRu
              ? 'Авторские сценарии на вечер, кастомные карточки, сохранение истории совпадений и пакеты «14 февраля», «Выходные в отеле».'
              : 'Curated evening scenarios, custom partner cards, saved match history, and seasonal Valentine’s & Hotel Weekend packs.'}
          </p>
          <div className="v-rails-row">
            {rails.map((r) => (
              <span key={r} className="v-rail-pill">
                {r}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
