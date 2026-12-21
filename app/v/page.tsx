'use client';

import React from 'react';
import Link from 'next/link';
import { useVariantGeo } from '../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../components/variants/GeoVpnTester';
import { gameHref } from '../../lib/variant-cards';

export default function VariantsHubPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';
  const { decision, ipLoading } = geo;

  const variants = [
    {
      href: '/v/warm/',
      tag: 'Variant 01 · Editorial & Store-Safe',
      accentClass: 'is-warm',
      titleRu: 'Тёплый вечер / Warm Date Night',
      titleEn: 'Warm Date Night · Editorial',
      pitchRu:
        'Мягкий, журнальный дизайн в тёплых тонах (айвори, бордо, терракота). Сразу в первом экране даёт полистать 3 реальные карточки без регистрации — снимает неловкость у пар, которые «не хотят сразу в 18+ опрос».',
      pitchEn:
        'Editorial ivory, sand & burgundy aesthetic. Opens with an instant 3-card interactive sampler right in the hero — zero signup wall, ideal for Stripe/Paddle & Google Play positioning.',
      bestForRu: 'Европа, Google Play / Stripe, пары в долгих отношениях, органика из поиска и Pinterest',
      bestForEn: 'Europe, Google Play / Stripe approval, long-term couples, organic search & Pinterest',
      fixesRu: 'Решает холодный старт («непонятно, зачем проходить длинный опрос»): пара за 3 секунды чувствует тон игры.',
      fixesEn: 'Fixes cold-start friction by letting couples taste the tone in 3 seconds.',
      ctaRu: 'Открыть «Тёплый вечер» →',
      ctaEn: 'Open Warm Date Night →',
    },
    {
      href: '/v/noir/',
      tag: 'Variant 02 · Atmospheric 18+',
      accentClass: 'is-noir',
      titleRu: 'Ночная искра / Noir 18+',
      titleEn: 'Noir 18+ · Secret Desires',
      pitchRu:
        'Тёмный бархатный обсидиан, приглушённый кармин и золото. Главный крючок: «Никто не увидит твои „нет“». Прямо на лендинге — мини-тизер тайного опроса (Хочу / Может / Нет) и интерактивный проводник по 4 уровням откровенности.',
      pitchEn:
        'Dark obsidian, velvet crimson & champagne gold. Leads with the secret-desires promise ("Nobody sees your no’s"), a playable 3-card mini survey teaser, and a 4-level heat explorer.',
      bestForRu: 'Вечерний трафик (пятница/суббота), РФ/СНГ, Telegram-каналы, высокая конверсия в платные паки',
      bestForEn: 'Friday/Saturday night traffic, Telegram & social ads, highest paid-pack conversion',
      fixesRu: 'Сразу показывает главную магию YesYes — безопасный мэтч желаний без неловких отказов.',
      fixesEn: 'Instantly demonstrates YesYes’s signature secret-match mechanic.',
      ctaRu: 'Открыть «Ночную искру» →',
      ctaEn: 'Open Noir 18+ →',
    },
    {
      href: '/v/play/',
      tag: 'Variant 03 · Play-First Mobile App',
      accentClass: 'is-play',
      titleRu: 'Старт за 10 секунд / Instant Play',
      titleEn: 'Instant Play-First · 10-Sec Start',
      pitchRu:
        'Никакого длинного лендинга: открываешь с телефона, выбираешь настроение вечера (Романтика / Флирт / Погорячее / Разговор), вписываешь имена и сразу тянешь реальные карточки. И в один тап — переход в комнату на 2 телефона.',
      pitchEn:
        'Zero marketing fluff: TikTok/mobile-first UI that drops you straight into picking tonight’s vibe and drawing real cards from deck.json, with 1-tap launch to a 2-phone room.',
      bestForRu: 'TikTok / Reels / Shorts трафик, молодая аудитория 20–30 лет, быстрый тест на свидании',
      bestForEn: 'TikTok / Reels / Shorts traffic, mobile-first couples, instant date-night tryout',
      fixesRu: 'Убирает 100% трения на первом экране — вовлечение за 10 секунд, пока пара сидит на диване.',
      fixesEn: 'Eliminates landing-page drop-off — playable in 10 seconds on the couch.',
      ctaRu: 'Открыть «Старт за 10 секунд» →',
      ctaEn: 'Open Instant Play-First →',
    },
  ];

  return (
    <div className="v-page v-hub">
      <VariantTopBar geo={geo} theme="hub" current="hub" />

      <main className="v-container">
        <section className="hub-hero">
          <div className="v-eyebrow">
            {isRu ? 'Лаборатория концепций · YesYes' : 'Concept Lab · YesYes'}
          </div>
          <h1>
            {isRu
              ? '3 варианта сайта + живой детектор РФ под VPN'
              : '3 interactive site variants + live Geo/VPN detector'}
          </h1>
          <p className="hub-lead">
            {isRu
              ? 'Каждый вариант использует реальные карточки из твоей колоды (340 карт), работает на двух языках (RU/EN) и автоматически адаптирует язык и платёжные методы под регион пользователя — даже если человек из России сидит через европейский VPN.'
              : 'Each variant uses your real 340-card deck, works in RU/EN, and adapts language & payment rails automatically — including Russian visitors browsing behind an EU VPN.'}
          </p>
        </section>

        {/* Live Geo/VPN Diagnostic Card */}
        <section className="hub-geo-card">
          <div className="hub-geo-top">
            <div>
              <span className={`hub-badge ${decision.vpnSuspected ? 'is-vpn' : 'is-ok'}`}>
                {decision.vpnSuspected
                  ? isRu
                    ? 'Обнаружен вероятный VPN'
                    : 'Likely VPN detected'
                  : isRu
                  ? 'Прямое определение'
                  : 'Direct detection'}
              </span>
              <h2>
                {isRu ? 'Что детектор видит прямо сейчас' : 'Live detector readout'}
              </h2>
            </div>
            <div className="hub-geo-presets">
              {(
                [
                  ['live', isRu ? 'Реальный браузер' : 'Live'],
                  ['ru_vpn_nl', isRu ? 'РФ через VPN (NL)' : 'RU via VPN (NL)'],
                  ['eu_berlin', isRu ? 'Европа (DE)' : 'Europe (DE)'],
                  ['by_minsk', isRu ? 'Минск (BY)' : 'Minsk (BY)'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={geo.presetId === id ? 'is-on' : ''}
                  onClick={() => geo.setPresetId(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="hub-geo-grid">
            <div className="hub-geo-stat">
              <div className="hub-geo-k">{isRu ? 'IP-геолокация' : 'IP Geolocation'}</div>
              <div className="hub-geo-v">
                {ipLoading
                  ? isRu
                    ? 'Проверяем...'
                    : 'Checking...'
                  : decision.signals.ipCountryCode
                  ? `${decision.signals.ipCountryCode} · ${decision.signals.ipCity || decision.signals.ipCountryName}`
                  : isRu
                  ? 'Только сигналы браузера'
                  : 'Browser signals only'}
              </div>
              <div className="hub-geo-sub">{decision.signals.ipOrg || 'GeoJS / ipwho.is'}</div>
            </div>

            <div className="hub-geo-stat">
              <div className="hub-geo-k">{isRu ? 'Часовой пояс + язык' : 'Timezone + Locale'}</div>
              <div className="hub-geo-v">{decision.signals.browserTimeZone}</div>
              <div className="hub-geo-sub">{decision.signals.languages.slice(0, 3).join(', ')}</div>
            </div>

            <div className="hub-geo-stat">
              <div className="hub-geo-k">{isRu ? 'Итог: регион и валюта' : 'Decision: Region & Rails'}</div>
              <div className="hub-geo-v">
                {decision.likelyRealRegion} → {geo.lang.toUpperCase()} /{' '}
                {geo.currency === 'RUB' ? '₽ RUB' : '€ EUR'}
              </div>
              <div className="hub-geo-sub">
                {(isRu ? decision.recommendedPaymentRailsRu : decision.recommendedPaymentRailsEn).join(' · ')}
              </div>
            </div>
          </div>

          <p className="hub-geo-note">
            <strong>{isRu ? 'Логика:' : 'Why:'}</strong>{' '}
            {isRu ? decision.reasonRu : decision.reasonEn}
            {' — '}
            {isRu
              ? 'Пользователю мы никогда не пишем «мы видим твой VPN»: просто тихо подставляем нужный язык и удобный способ оплаты с ручным переключателем.'
              : 'End users never see a creepy VPN warning — we simply default to the right language and payment rails with a manual toggle.'}
          </p>
        </section>

        {/* 3 Variants Grid */}
        <section className="hub-grid">
          {variants.map((v) => (
            <article key={v.href} className={`hub-card ${v.accentClass}`}>
              <div className="hub-card-tag">{v.tag}</div>
              <h3>{isRu ? v.titleRu : v.titleEn}</h3>
              <p className="hub-card-pitch">{isRu ? v.pitchRu : v.pitchEn}</p>

              <div className="hub-card-meta">
                <div>
                  <span>{isRu ? 'Для кого:' : 'Best for:'}</span>
                  <p>{isRu ? v.bestForRu : v.bestForEn}</p>
                </div>
                <div>
                  <span>{isRu ? 'Что чинит:' : 'What it fixes:'}</span>
                  <p>{isRu ? v.fixesRu : v.fixesEn}</p>
                </div>
              </div>

              <Link href={v.href} className="hub-card-cta">
                {isRu ? v.ctaRu : v.ctaEn}
              </Link>
            </article>
          ))}
        </section>

        <section className="hub-footer-bar">
          <div>
            <strong>{isRu ? 'Текущая рабочая игра на месте:' : 'Current live prototype is untouched:'}</strong>{' '}
            {isRu
              ? 'основные маршруты и P2P-комнаты работают как раньше.'
              : 'main routes and two-phone P2P rooms remain intact.'}
          </div>
          <div className="hub-footer-links">
            <a href={gameHref('ru')}>{isRu ? 'Открыть /ru/' : 'Open /ru/'}</a>
            <a href={gameHref('en')}>{isRu ? 'Открыть / (EN)' : 'Open / (EN)'}</a>
            <a href={gameHref(geo.lang, 'room')}>
              {isRu ? 'Комната на 2 телефона' : '2-Phone Room'}
            </a>
          </div>
        </section>
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
