'use client';

import React, { useMemo, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import { cardsByLevel, gameHref } from '../../../lib/variant-cards';

interface StarTier {
  id: string;
  stars: number;
  titleRu: string;
  titleEn: string;
  descRu: string;
  descEn: string;
  rubPrice: string;
  eurPrice: string;
}

const STAR_TIERS: StarTier[] = [
  {
    id: 'night',
    stars: 150,
    titleRu: 'На вечер (24 часа)',
    titleEn: 'Tonight Pass (24h)',
    descRu: 'Все 4 уровня + тайная комната на двоих',
    descEn: 'All 4 levels + private two-phone room',
    rubPrice: '290 ₽',
    eurPrice: '€3.49',
  },
  {
    id: 'valentine',
    stars: 350,
    titleRu: 'Спецпак «14 февраля»',
    titleEn: 'Valentine’s Special Pack',
    descRu: '30 новых карточек + квест в 3 акта навсегда',
    descEn: '30 curated cards + 3-act evening quest forever',
    rubPrice: '490 ₽',
    eurPrice: '€5.99',
  },
  {
    id: 'forever',
    stars: 690,
    titleRu: 'YesYes Навсегда (Pro)',
    titleEn: 'YesYes Lifetime Pro',
    descRu: 'Все будущие колоды, свои карточки и режимы',
    descEn: 'All future decks, custom cards & party modes',
    rubPrice: '990 ₽',
    eurPrice: '€11.99',
  },
];

export default function TgMiniAppPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';
  const isRub = geo.currency === 'RUB';

  const [tgTheme, setTgTheme] = useState<'dark' | 'light'>('dark');
  const [cardIdx, setCardIdx] = useState(0);
  const [showStarsSheet, setShowStarsSheet] = useState(false);
  const [selectedTierId, setSelectedTierId] = useState('valentine');
  const [paymentDone, setPaymentDone] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const deck = useMemo(
    () => [...cardsByLevel('nezhno').slice(0, 4), ...cardsByLevel('teplo').slice(0, 4)],
    []
  );
  const card = deck[cardIdx % deck.length];
  const selectedTier = STAR_TIERS.find((t) => t.id === selectedTierId) ?? STAR_TIERS[1];
  const inviteLink = 'https://t.me/yesyesgame_bot?startapp=room_7K4M9';

  function copyInvite() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(inviteLink).catch(() => {});
    }
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2200);
  }

  return (
    <div className="m-page is-tg">
      <VariantTopBar geo={geo} theme="noir" current="tg-app" />

      <main className="m-container">
        <section className="m-hero">
          <span className="m-eyebrow">
            {isRu ? 'Telegram Mini App · Работает в РФ без VPN' : 'Telegram Mini App · Zero-VPN + Stars'}
          </span>
          <h1>
            {isRu
              ? 'Прототип YesYes внутри Telegram'
              : 'YesYes Native Telegram Mini App Prototype'}
          </h1>
          <p>
            {isRu
              ? 'Открывается в 1 тап прямо в переписке с партнёром, без VPN и регистрации. Монетизация через Telegram Stars + Tribute (СБП / карты РФ / €).'
              : 'Launches in 1 tap inside your couple’s Telegram chat — zero signup, instant room invite, and native Telegram Stars + Tribute checkout.'}
          </p>
        </section>

        <div className="m-pills">
          <button
            type="button"
            className={'m-pill' + (tgTheme === 'dark' ? ' is-on' : '')}
            onClick={() => setTgTheme('dark')}
          >
            {isRu ? '🌙 Тёмная тема TG' : '🌙 TG Dark Theme'}
          </button>
          <button
            type="button"
            className={'m-pill' + (tgTheme === 'light' ? ' is-on' : '')}
            onClick={() => setTgTheme('light')}
          >
            {isRu ? '☀️ Светлая тема TG' : '☀️ TG Light Theme'}
          </button>
          <button
            type="button"
            className={'m-pill' + (showStarsSheet ? ' is-on' : '')}
            onClick={() => {
              setShowStarsSheet((s) => !s);
              setPaymentDone(null);
            }}
          >
            {isRu ? '⭐ Открыть оплату Stars' : '⭐ Toggle Stars Sheet'}
          </button>
        </div>

        <div className={'w2-tg-phone' + (tgTheme === 'light' ? ' is-light' : '')}>
          {/* Native Telegram Header */}
          <div className="w2-tg-bar">
            <span style={{ fontSize: 13, color: '#2aabee', fontWeight: 600 }}>
              {isRu ? 'Закрыть' : 'Close'}
            </span>
            <div className="w2-tg-title">
              <strong>YesYes · 18+</strong>
              <span>@yesyesgame_bot · mini app</span>
            </div>
            <span style={{ fontSize: 16, opacity: 0.7 }}>⋯</span>
          </div>

          <div className="w2-tg-body">
            <div className="w2-tg-badge">
              <span>⚡</span>
              <span>
                {isRu
                  ? 'Без VPN в РФ · Оплата Stars и СБП'
                  : 'Zero-VPN in RU · Stars & Card Ready'}
              </span>
            </div>

            {/* Playable Quick Card */}
            {card && (
              <div className="w2-tg-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#2aabee' }}>
                    {isRu ? 'Быстрый фант · ' + (cardIdx + 1) + '/' + deck.length : 'Quick Draw · ' + (cardIdx + 1) + '/' + deck.length}
                  </span>
                  <span style={{ fontSize: 11, opacity: 0.65 }}>
                    {card.level === 'nezhno' ? (isRu ? 'Нежно' : 'Tender') : (isRu ? 'Тепло' : 'Warm')}
                  </span>
                </div>
                <p style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 23, lineHeight: 1.25, margin: '0 0 14px' }}>
                  {isRu ? card.text_ru : card.text_en}
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="m-btn m-btn-ghost"
                    style={{
                      flex: 1,
                      padding: '10px 12px',
                      fontSize: 13,
                      color: 'inherit',
                      borderColor: tgTheme === 'light' ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.16)',
                    }}
                    onClick={() => setCardIdx((i) => (i + 1) % deck.length)}
                  >
                    {isRu ? 'Следующая →' : 'Next card →'}
                  </button>
                  <button
                    type="button"
                    className="m-btn m-btn-primary"
                    style={{ padding: '10px 14px', fontSize: 13 }}
                    onClick={() => {
                      setShowStarsSheet(true);
                      setPaymentDone(null);
                    }}
                  >
                    {isRu ? '⭐ Открыть паки' : '⭐ Unlock Packs'}
                  </button>
                </div>
              </div>
            )}

            {/* Invite Partner in Telegram Chat */}
            <div className="w2-tg-card">
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
                {isRu ? 'Пригласить партнёра в чате Telegram' : 'Invite partner in Telegram chat'}
              </div>
              <div style={{ fontSize: 12, opacity: 0.72, marginBottom: 10, wordBreak: 'break-all' }}>
                {inviteLink}
              </div>
              <button
                type="button"
                className="m-btn m-btn-ghost m-btn-full"
                style={{
                  padding: '10px 12px',
                  fontSize: 13,
                  color: 'inherit',
                  borderColor: tgTheme === 'light' ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.16)',
                }}
                onClick={copyInvite}
              >
                {copiedInvite
                  ? isRu
                    ? '✓ Ссылка-инвайт скопирована для чата!'
                    : '✓ Telegram invite link copied!'
                  : isRu
                  ? '✈️ Отправить партнёру в Telegram'
                  : '✈️ Share room in Telegram'}
              </button>
            </div>

            {/* Telegram Stars Unlock Sheet */}
            {showStarsSheet && (
              <div className="w2-tg-sheet">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <strong style={{ fontSize: 14 }}>
                    {isRu ? '⭐ Оплата в Telegram Stars' : '⭐ Unlock with Telegram Stars'}
                  </strong>
                  <button
                    type="button"
                    onClick={() => setShowStarsSheet(false)}
                    style={{ background: 'none', border: 'none', color: '#2aabee', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}
                  >
                    {isRu ? 'Свернуть' : 'Hide'}
                  </button>
                </div>

                {STAR_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    className={'w2-star-tier' + (selectedTierId === tier.id ? ' is-selected' : '')}
                    onClick={() => {
                      setSelectedTierId(tier.id);
                      setPaymentDone(null);
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>
                        {isRu ? tier.titleRu : tier.titleEn}
                      </div>
                      <div style={{ fontSize: 11, opacity: 0.7 }}>
                        {isRu ? tier.descRu : tier.descEn}
                      </div>
                    </div>
                    <strong style={{ fontSize: 14, color: '#f59e0b', whiteSpace: 'nowrap' }}>
                      {tier.stars} ⭐
                    </strong>
                  </button>
                ))}

                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button
                    type="button"
                    className="m-btn m-btn-ghost"
                    style={{
                      flex: 1,
                      padding: '10px 10px',
                      fontSize: 12,
                      color: 'inherit',
                      borderColor: tgTheme === 'light' ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.16)',
                    }}
                    onClick={() =>
                      setPaymentDone(
                        isRu
                          ? 'Открыт резервный чекаут Tribute (' + (isRub ? selectedTier.rubPrice + ' · СБП / РФ' : selectedTier.eurPrice + ' · EU Card') + ')'
                          : 'Opened Tribute fallback checkout (' + (isRub ? selectedTier.rubPrice + ' · RU/SBP' : selectedTier.eurPrice + ' · EU Card') + ')'
                      )
                    }
                  >
                    {isRub
                      ? isRu
                        ? 'Tribute · ' + selectedTier.rubPrice + ' (СБП / РФ)'
                        : 'Tribute · ' + selectedTier.rubPrice + ' (SBP/RU)'
                      : 'Tribute · ' + selectedTier.eurPrice + ' (EU Card)'}
                  </button>
                </div>

                {paymentDone && (
                  <p style={{ fontSize: 12, color: '#22c55e', margin: '10px 0 0', fontWeight: 600 }}>
                    ✓ {paymentDone}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Native Telegram Sticky MainButton */}
          <button
            type="button"
            className="w2-tg-mainbtn"
            onClick={() => {
              if (!showStarsSheet) {
                setShowStarsSheet(true);
              } else {
                setPaymentDone(
                  isRu
                    ? 'Демо: списано ' + selectedTier.stars + ' ⭐ — пакет «' + selectedTier.titleRu + '» открыт мгновенно!'
                    : 'Demo: paid ' + selectedTier.stars + ' ⭐ — “' + selectedTier.titleEn + '” unlocked instantly!'
                );
              }
            }}
          >
            {showStarsSheet
              ? isRu
                ? 'Оплатить ' + selectedTier.stars + ' ⭐ в 1 тап'
                : 'Pay ' + selectedTier.stars + ' ⭐ in 1 tap'
              : isRu
              ? 'Открыть полную колоду · от 150 ⭐'
              : 'Unlock Full Deck · from 150 ⭐'}
          </button>
        </div>

        <div className="w2-actions" style={{ justifyContent: 'center', marginTop: 22 }}>
          <a href={gameHref(geo.lang, 'room')} className="m-btn m-btn-ghost">
            {isRu ? 'Открыть веб-комнату на 2 телефона →' : 'Open Web 2-Phone Room →'}
          </a>
        </div>
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
