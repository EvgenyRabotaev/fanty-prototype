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
      tag: 'Landing 01 · Editorial & Store-Safe',
      accentClass: 'is-warm',
      titleRu: 'Тёплый вечер / Warm Date Night',
      titleEn: 'Warm Date Night · Editorial',
      pitchRu:
        'Мягкий журнальный дизайн (айвори, бордо, терракота). В первом экране даёт полистать 3 реальные карточки без регистрации — безопасен для Stripe/Google Play.',
      pitchEn:
        'Editorial ivory, sand & burgundy aesthetic. Instant 3-card interactive sampler in the hero — ideal for Stripe/Paddle & Google Play positioning.',
      bestForRu: 'Европа, Google Play, пары в долгих отношениях, органика',
      bestForEn: 'Europe, Google Play / Stripe, long-term couples, SEO & Pinterest',
      fixesRu: 'Снимает холодный старт: пара за 3 секунды чувствует тон игры.',
      fixesEn: 'Fixes cold-start friction by letting couples taste the tone in 3 seconds.',
      ctaRu: 'Открыть «Тёплый вечер» →',
      ctaEn: 'Open Warm Date Night →',
    },
    {
      href: '/v/noir/',
      tag: 'Landing 02 · Atmospheric 18+',
      accentClass: 'is-noir',
      titleRu: 'Ночная искра / Noir 18+',
      titleEn: 'Noir 18+ · Secret Desires',
      pitchRu:
        'Тёмный обсидиан, кармин и золото. Главный крючок: «Никто не увидит твои „нет“». Мини-тизер тайного опроса и проводник по 4 уровням откровенности.',
      pitchEn:
        'Dark obsidian, velvet crimson & gold. Leads with the secret-desires promise, a playable 3-card mini survey, and a 4-level heat explorer.',
      bestForRu: 'Вечерний трафик (пт/сб), РФ/СНГ, Telegram, высокая конверсия в оплату',
      bestForEn: 'Friday/Saturday night traffic, Telegram & social ads, high conversion',
      fixesRu: 'Сразу показывает магию YesYes — безопасный мэтч желаний.',
      fixesEn: 'Instantly demonstrates YesYes’s signature secret-match mechanic.',
      ctaRu: 'Открыть «Ночную искру» →',
      ctaEn: 'Open Noir 18+ →',
    },
    {
      href: '/v/play/',
      tag: 'Landing 03 · Play-First Mobile App',
      accentClass: 'is-play',
      titleRu: 'Старт за 10 секунд / Instant Play',
      titleEn: 'Instant Play-First · 10-Sec Start',
      pitchRu:
        'Никакого длинного лендинга: открыл с телефона, выбрал настроение вечера и сразу тянешь реальные карточки. В один тап — переход в комнату на 2 телефона.',
      pitchEn:
        'Zero marketing fluff: mobile-first UI that drops you straight into picking tonight’s vibe and drawing real cards, with 1-tap 2-phone room launch.',
      bestForRu: 'TikTok / Reels / Shorts, молодая аудитория, быстрый тест на свидании',
      bestForEn: 'TikTok / Reels / Shorts, mobile-first couples, instant couch tryout',
      fixesRu: 'Убирает 100% трения на первом экране — вовлечение за 10 секунд.',
      fixesEn: 'Eliminates landing-page drop-off — playable in 10 seconds.',
      ctaRu: 'Открыть «Старт за 10 секунд» →',
      ctaEn: 'Open Instant Play-First →',
    },
  ];

  const modes = [
    {
      href: '/v/dice/',
      icon: '🎲',
      badgeRu: 'Режим 01 · 3D-кубики',
      badgeEn: 'Mode 01 · 3D Dice',
      titleRu: 'Кубики страсти',
      titleEn: 'Passion Dice',
      descRu:
        '3 анимированных 3D-кубика (Действие · Зона · Время), 4 уровня откровенности, закрепление граней, переброс одного кубика и встроенный таймер.',
      descEn:
        '3 animated 3D CSS dice (Action · Focus · Mood), 4 heat levels, die-lock & single re-roll, and a live countdown timer.',
    },
    {
      href: '/v/roulette/',
      icon: '🎡',
      badgeRu: 'Режим 02 · Рулетка + Секрет',
      badgeEn: 'Mode 02 · Wheel + Secret',
      titleRu: 'Колесо желаний',
      titleEn: 'Desire Roulette',
      descRu:
        'Интерактивное SVG-колесо на 8 реальных карточек из колоды + возможность тайно подмешать своё желание, замаскированное под обычный сектор.',
      descEn:
        'Smooth 8-slice SVG spinning wheel pulling real cards from deck.json, plus anonymous Secret Cards masked as normal slices.',
    },
    {
      href: '/v/valentine/',
      icon: '💘',
      badgeRu: 'Режим 03 · 14 февраля + Paywall',
      badgeEn: 'Mode 03 · Valentine’s + Paywall',
      titleRu: 'Вечер 14 февраля · Квест',
      titleEn: 'Valentine’s 90-Min Quest',
      descRu:
        '3-актный сценарий вечера, интерактивный прототип пейволла на экране совпадений (₽ / € по Geo/VPN) и генератор «Открытки вечера» PNG 1080×1920 для Stories.',
      descEn:
        'Guided 3-act date night, live Geo/VPN Match-Screen Paywall prototype (₽ / €), and a real 1080×1920 Stories Vibe Card PNG generator.',
    },
    {
      href: '/v/ldr/',
      icon: '🌍',
      badgeRu: 'Режим 04 · На расстоянии',
      badgeEn: 'Mode 04 · Long-Distance',
      titleRu: 'Пары на расстоянии',
      titleEn: 'Long-Distance Mode',
      descRu:
        '18 двуязычных карточек для видеозвонков, голосовых и переписки across 3 уровня, встроенный таймер и 1-тап приглашение в комнату на 2 телефона.',
      descEn:
        '18 bilingual cards for video calls, voice notes, and text flirting across 3 heat levels, with timer & 1-tap 2-phone room invite.',
    },
    {
      href: '/v/lovense/',
      icon: '💜',
      badgeRu: 'Режим 05 · Smart Toy + Affiliate',
      badgeEn: 'Mode 05 · Smart Toy Lab',
      titleRu: 'Lovense Sync · Песочница',
      titleEn: 'Lovense Sync Sandbox',
      descRu:
        'Прототип управления смарт-игрушками: Lovense Remote QR, Web Bluetooth, живой Симулятор с волной, 4 паттерна, Card Sync с колодой, кнопка STOP и affiliate-модель.',
      descEn:
        'Interactive Lovense / Buttplug.io sandbox: Remote QR, Web Bluetooth, live Simulator waveform, 4 pulse patterns, Card Sync, STOP kill switch & affiliate preview.',
    },
    {
      href: '/v/quiz/',
      icon: '✨',
      badgeRu: 'Режим 06 · Виральный квиз',
      badgeEn: 'Mode 06 · Viral Lead Magnet',
      titleRu: 'Тест совместимости за 60 сек',
      titleEn: '60-Sec Couple Quiz',
      descRu:
        'Виральный квиз для TikTok и Telegram: 6 вопросов → архетип пары, индекс химии, скачиваемая Stories-карточка PNG и переход в игру в 1 клик.',
      descEn:
        'TikTok/Telegram lead-magnet quiz: 6 fast questions → couple archetype, chemistry score, downloadable Stories PNG card & 1-tap CTA into YesYes.',
    },
  ];

  const growthPrototypes = [
    {
      href: '/v/aviasales/',
      icon: '✈️',
      badgeRu: 'PR · Виральность · Stories',
      badgeEn: 'PR · Viral · Stories',
      titleRu: 'Генератор намёков и мемов (Aviasales)',
      titleEn: 'Aviasales-Style Hint & Spark Studio',
      descRu:
        'Генератор дерзких намёков партнёру, «Калькулятор скуки в паре» и случайный фант-мем — с рендером PNG 1080×1920 для Stories.',
      descEn:
        'Witty partner hints, Couple Spark Meter sliders, and instant cheeky dares — with live 1080×1920 Stories PNG export.',
    },
    {
      href: '/v/b2b-hotel/',
      icon: '🏨',
      badgeRu: 'B2B · White-Label · 30% RevShare',
      badgeEn: 'B2B · White-Label · 30% RevShare',
      titleRu: 'Демо для бутик-отелей и глэмпингов',
      titleEn: 'B2B Boutique Hotel & Glamping Demo',
      descRu:
        'Живой кастомайзер бренда отеля, печатный QR-тейблтент на тумбочку и калькулятор пассивного дохода (₽ / €).',
      descEn:
        'Live hotel brand customizer, printable nightstand QR table-tent card, and 30% RevShare revenue calculator.',
    },
    {
      href: '/v/gift/',
      icon: '🎁',
      badgeRu: 'High-Ticket · 990–1 990 ₽ / €19–€29',
      badgeEn: 'High-Ticket · €19–€29 Gift',
      titleRu: 'Именной подарочный квест',
      titleEn: 'Personalized Gift Quest Builder',
      descRu:
        'Конструктор подарка с именами и 2 личными воспоминаниями, кодирование в ссылку #gift=... и анимированный конверт получателя.',
      descEn:
        'Custom gift builder with names, 2 personal memories, shareable #gift=... link, and animated wax-seal unwrap mode.',
    },
    {
      href: '/v/tg-app/',
      icon: '📱',
      badgeRu: 'РФ без VPN · Telegram Stars',
      badgeEn: 'Zero-VPN RU · Telegram Stars',
      titleRu: 'Прототип Telegram Mini App',
      titleEn: 'Telegram Mini App Prototype',
      descRu:
        'Нативный интерфейс TG (тёмная/светлая тема), инвайт в чат, оплата в Telegram Stars (150/350/690 ⭐) и фолбэк на Tribute.',
      descEn:
        'Authentic Telegram Mini App shell, chat room invite, Stars unlock sheet (150/350/690 ⭐), and Tribute card fallback.',
    },
    {
      href: '/v/pseo/',
      icon: '🔎',
      badgeRu: 'Органический трафик · 6 языков',
      badgeEn: 'Organic Traffic · 6 Languages',
      titleRu: 'pSEO-хаб (1 000 страниц под Google/Яндекс)',
      titleEn: 'pSEO Hub (1,000 Pages Architecture)',
      descRu:
        'Живой переключатель 4 SEO-страниц: SERP-превью, встроенный виджет карточек в статье, FAQPage Schema и карта hreflang.',
      descEn:
        'Live 4-topic SEO template switcher with SERP preview, embedded zero-bounce card widget, FAQPage Schema, and 6-language hreflang.',
    },
  ];

  return (
    <div className="v-page v-hub">
      <VariantTopBar geo={geo} theme="hub" current="hub" />

      <main className="v-container">
        <section className="hub-hero">
          <div className="v-eyebrow">
            {isRu ? 'Продуктовая лаборатория · YesYes' : 'Product Lab · YesYes'}
          </div>
          <h1>
            {isRu
              ? '15 рабочих прототипов YesYes · от лендингов до админки'
              : '15 live YesYes prototypes · from landings to admin'}
          </h1>
          <p className="hub-lead">
            {isRu
              ? 'Все 15 страниц работают на реальной колоде (340 карт), переключаются между RU/EN и ₽/€, подключены к живому детектору РФ под VPN, трекеру событий и мультирегионному куки-баннеру.'
              : 'All 15 prototypes share your 340-card deck, instant RU/EN and ₽/€ switching, live Geo/VPN detection, real-time analytics, and multi-region cookie compliance.'}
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
              <h2>{isRu ? 'Что детектор видит прямо сейчас' : 'Live detector readout'}</h2>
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

          <p className="hub-geo-note">{isRu ? decision.reasonRu : decision.reasonEn}</p>
        </section>

        {/* International Languages & 20 pSEO Guides Bar */}
        <section
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            padding: '14px 18px',
            marginBottom: '22px',
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(246, 214, 198, 0.16)',
          }}
        >
          <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
            {isRu
              ? '🌍 6 языков + 20 SEO-гайдов (статика + hreflang):'
              : '🌍 6 Languages + 20 Live pSEO Guides (static + hreflang):'}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <Link href="/de/" className="hub-card-cta" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
              🇩🇪 /de/
            </Link>
            <Link href="/es/" className="hub-card-cta" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
              🇪🇸 /es/
            </Link>
            <Link href="/fr/" className="hub-card-cta" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
              🇫🇷 /fr/
            </Link>
            <Link href="/pl/" className="hub-card-cta" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
              🇵🇱 /pl/
            </Link>
            <Link href="/guides/" className="hub-card-cta" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
              📚 {isRu ? '20 гайдов (/guides/)' : '20 Guides (/guides/)'}
            </Link>
          </div>
        </section>

        {/* Section 1: 3 Landing Variants */}
        <div className="hub-section-head">
          <h2>{isRu ? '3 варианта главного сайта (Лендинги)' : '3 Main Site Variants (Landings)'}</h2>
          <span>{isRu ? 'A/B тест позиционирования' : 'Positioning A/B Test'}</span>
        </div>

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

        {/* Section 2: 6 Interactive Mode Prototypes */}
        <div className="hub-section-head">
          <h2>{isRu ? '6 игровых режимов' : '6 Interactive Game Modes'}</h2>
          <span>{isRu ? 'Рабочие фичи · Можно тыкать с телефона' : 'Playable Mobile Prototypes'}</span>
        </div>

        <section className="hub-modes-grid">
          {modes.map((m) => (
            <article key={m.href} className="hub-mode-card">
              <div className="hub-mode-icon" aria-hidden="true">{m.icon}</div>
              <span className="hub-mode-badge">{isRu ? m.badgeRu : m.badgeEn}</span>
              <h3>{isRu ? m.titleRu : m.titleEn}</h3>
              <p>{isRu ? m.descRu : m.descEn}</p>
              <Link href={m.href} className="hub-card-cta">
                {isRu ? 'Открыть прототип →' : 'Launch prototype →'}
              </Link>
            </article>
          ))}
        </section>

        {/* Section 3: 5 Viral, B2B & Growth Prototypes */}
        <div className="hub-section-head">
          <h2>{isRu ? '5 вирусных, B2B и growth-прототипов' : '5 Viral, B2B & Growth Prototypes'}</h2>
          <span>{isRu ? 'Масштабирование · Aviasales-PR · B2B · pSEO' : 'Scale · Viral PR · B2B · pSEO'}</span>
        </div>

        <section className="hub-modes-grid">
          {growthPrototypes.map((g) => (
            <article key={g.href} className="hub-mode-card">
              <div className="hub-mode-icon" aria-hidden="true">{g.icon}</div>
              <span className="hub-mode-badge">{isRu ? g.badgeRu : g.badgeEn}</span>
              <h3>{isRu ? g.titleRu : g.titleEn}</h3>
              <p>{isRu ? g.descRu : g.descEn}</p>
              <Link href={g.href} className="hub-card-cta">
                {isRu ? 'Открыть прототип →' : 'Launch prototype →'}
              </Link>
            </article>
          ))}
        </section>


        {/* Section 4: Page #15 — Admin, Analytics & Multi-Region Cookies */}
        <div className="hub-section-head">
          <h2>{isRu ? 'Аналитика, админка и куки (№ 15)' : 'Admin, Analytics & Cookies (#15)'}</h2>
          <span>{isRu ? 'Live-трекер · Воронка · GDPR / 152-ФЗ / 99-З / CCPA' : 'Live Tracker · Funnel · 5 Legal Regimes'}</span>
        </div>

        <section className="hub-admin-highlight">
          <div>
            <span className="hub-mode-badge">
              {isRu ? 'Прототип 15 · Пульт основателя' : 'Prototype 15 · Founder Command Center'}
            </span>
            <h3>{isRu ? 'Админка аналитики, воронка уходов и мультирегионные куки' : 'Analytics Admin, Exit Funnel & Multi-Region Cookies'}</h3>
            <p>
              {isRu
                ? 'Сбор твоих реальных кликов, скролла и уходов в localStorage, A/B-сравнение лендингов, лаборатория куки-баннера для ЕС/РФ/VPN/РБ/США, генератор промокодов и таблица B2B-партнёров.'
                : 'Real client-side event tracker (localStorage), 6-step funnel & exit screens, landing A/B comparison, 5-region cookie compliance lab, access code generator, and B2B partner RevShare table.'}
            </p>
          </div>
          <Link href="/v/admin/" className="hub-card-cta" style={{ whiteSpace: 'nowrap' }}>
            {isRu ? 'Открыть /v/admin/ →' : 'Open /v/admin/ →'}
          </Link>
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
