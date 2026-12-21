'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import { cardsByLevel, gameHref, type LevelId } from '../../../lib/variant-cards';

interface GiftPayload {
  from: string;
  to: string;
  occ: string;
  m1: string;
  m2: string;
  lvl: LevelId;
}

const OCCASIONS = [
  { id: 'valentine', ru: '14 февраля', en: 'Valentine’s Day' },
  { id: 'anniversary', ru: 'Годовщина', en: 'Anniversary' },
  { id: 'newyear', ru: 'Новый год', en: 'New Year’s Eve' },
  { id: 'justbecause', ru: 'Просто так', en: 'Just Because' },
];

function encodeGift(p: GiftPayload): string {
  try {
    const json = JSON.stringify(p);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

function decodeGift(encoded: string): GiftPayload | null {
  try {
    const norm = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const pad = norm + '='.repeat((4 - (norm.length % 4)) % 4);
    const bin = atob(pad);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<GiftPayload>;
    if (!parsed.from || !parsed.to) return null;
    return {
      from: String(parsed.from).slice(0, 40),
      to: String(parsed.to).slice(0, 40),
      occ: String(parsed.occ || 'valentine'),
      m1: String(parsed.m1 || '').slice(0, 180),
      m2: String(parsed.m2 || '').slice(0, 180),
      lvl: (['nezhno', 'teplo', 'goryacho'].includes(String(parsed.lvl)) ? parsed.lvl : 'teplo') as LevelId,
    };
  } catch {
    return null;
  }
}

export default function GiftQuestPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';
  const isRub = geo.currency === 'RUB';

  const [mode, setMode] = useState<'builder' | 'unwrap'>('builder');
  const [opened, setOpened] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const [fromName, setFromName] = useState('Женя');
  const [toName, setToName] = useState('Вика');
  const [occasion, setOccasion] = useState('valentine');
  const [mem1, setMem1] = useState('Тот вечер, когда мы смеялись до двух ночи и забыли про время');
  const [mem2, setMem2] = useState('Наш секретный плейлист в дороге и кофе на заправке');
  const [level, setLevel] = useState<LevelId>('teplo');
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const h = window.location.hash;
    if (h.startsWith('#gift=')) {
      const decoded = decodeGift(h.slice(6));
      if (decoded) {
        setFromName(decoded.from);
        setToName(decoded.to);
        setOccasion(decoded.occ);
        setMem1(decoded.m1);
        setMem2(decoded.m2);
        setLevel(decoded.lvl);
        setMode('unwrap');
        setOpened(false);
      }
    }
  }, []);

  const payload: GiftPayload = useMemo(
    () => ({
      from: fromName.trim() || (isRu ? 'Твой человек' : 'Your partner'),
      to: toName.trim() || (isRu ? 'Любимая' : 'My love'),
      occ: occasion,
      m1: mem1.trim(),
      m2: mem2.trim(),
      lvl: level,
    }),
    [fromName, toName, occasion, mem1, mem2, level, isRu]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const encoded = encodeGift(payload);
    const base = window.location.origin + window.location.pathname;
    setShareUrl(base + '#gift=' + encoded);
  }, [payload]);

  const occObj = OCCASIONS.find((o) => o.id === occasion) ?? OCCASIONS[0];

  const giftDeck = useMemo(() => {
    const custom: { isMemory: boolean; text: string }[] = [];
    if (payload.m1) {
      custom.push({
        isMemory: true,
        text: isRu
          ? 'Наше воспоминание №1: «' + payload.m1 + '». Расскажите друг другу, что вы почувствовали в тот момент.'
          : 'Our Memory #1: “' + payload.m1 + '”. Share what you secretly felt in that exact moment.',
      });
    }
    if (payload.m2) {
      custom.push({
        isMemory: true,
        text: isRu
          ? 'Наше воспоминание №2: «' + payload.m2 + '». Повторите маленький жест из того дня прямо сейчас.'
          : 'Our Memory #2: “' + payload.m2 + '”. Recreate one small gesture from that day right now.',
      });
    }
    const curated = cardsByLevel(payload.lvl)
      .slice(0, 4)
      .map((c) => ({ isMemory: false, text: isRu ? c.text_ru : c.text_en }));
    return [...custom, ...curated];
  }, [payload, isRu]);

  function copyLink() {
    if (typeof navigator !== 'undefined' && navigator.clipboard && shareUrl) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div className="m-page is-gift">
      <VariantTopBar geo={geo} theme="noir" current="gift" />

      <main className="m-container">
        <section className="m-hero">
          <span className="m-eyebrow">
            {isRu ? 'High-Ticket продукт · 990–1 990 ₽ / €19–€29' : 'High-Ticket Product · €19–€29 Gift Quest'}
          </span>
          <h1>
            {isRu
              ? 'Именной подарочный квест для пары'
              : 'Personalized Gift Quest Builder'}
          </h1>
          <p>
            {isRu
              ? 'Соберите персональный вечер с именами и двумя личными воспоминаниями — получатель откроет анимированный конверт по вашей ссылке.'
              : 'Craft a custom date-night quest with your names and inside memories — your partner unwraps an animated luxury envelope via a private link.'}
          </p>
        </section>

        <div className="m-pills">
          <button
            type="button"
            className={'m-pill' + (mode === 'builder' ? ' is-on' : '')}
            onClick={() => setMode('builder')}
          >
            {isRu ? '✍️ Конструктор подарка' : '✍️ Gift Builder'}
          </button>
          <button
            type="button"
            className={'m-pill' + (mode === 'unwrap' ? ' is-on' : '')}
            onClick={() => {
              setMode('unwrap');
              setOpened(false);
              setCardIdx(0);
            }}
          >
            {isRu ? '💌 Открыть как получатель' : '💌 Preview Gift Unwrap'}
          </button>
        </div>

        {mode === 'builder' ? (
          <section className="m-card">
            <div className="w2-two-col">
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                  <div>
                    <label className="m-label" htmlFor="gift-from">
                      {isRu ? 'От кого (твоё имя)' : 'From (your name)'}
                    </label>
                    <input
                      id="gift-from"
                      className="m-input"
                      value={fromName}
                      onChange={(e) => setFromName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="m-label" htmlFor="gift-to">
                      {isRu ? 'Для кого (имя партнёра)' : 'To (partner’s name)'}
                    </label>
                    <input
                      id="gift-to"
                      className="m-input"
                      value={toName}
                      onChange={(e) => setToName(e.target.value)}
                    />
                  </div>
                </div>

                <label className="m-label">{isRu ? 'Повод' : 'Occasion'}</label>
                <div className="m-pills" style={{ justifyContent: 'flex-start', marginBottom: 14 }}>
                  {OCCASIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={'m-pill' + (occasion === o.id ? ' is-on' : '')}
                      onClick={() => setOccasion(o.id)}
                    >
                      {isRu ? o.ru : o.en}
                    </button>
                  ))}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label className="m-label" htmlFor="gift-m1">
                    {isRu ? 'Личное воспоминание / шутка №1' : 'Personal memory / inside joke #1'}
                  </label>
                  <input
                    id="gift-m1"
                    className="m-input"
                    value={mem1}
                    onChange={(e) => setMem1(e.target.value)}
                  />
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label className="m-label" htmlFor="gift-m2">
                    {isRu ? 'Личное воспоминание / шутка №2' : 'Personal memory / inside joke #2'}
                  </label>
                  <input
                    id="gift-m2"
                    className="m-input"
                    value={mem2}
                    onChange={(e) => setMem2(e.target.value)}
                  />
                </div>

                <label className="m-label">{isRu ? 'Накал вечера' : 'Heat level'}</label>
                <div className="m-pills" style={{ justifyContent: 'flex-start' }}>
                  {(
                    [
                      ['nezhno', isRu ? 'Нежно' : 'Tender'],
                      ['teplo', isRu ? 'Тепло' : 'Warm'],
                      ['goryacho', isRu ? 'Горячо' : 'Hot'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className={'m-pill' + (level === id ? ' is-on' : '')}
                      onClick={() => setLevel(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="w2-copy-box" style={{ margin: 0 }}>
                <span className="w2-gift-memory-badge">
                  {isRub ? '1 290 ₽ разово · Подарок навсегда' : '€19 one-time · Yours forever'}
                </span>
                <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 26, margin: '4px 0 8px' }}>
                  {isRu
                    ? 'Секретный вечер для ' + payload.to
                    : 'Secret Evening for ' + payload.to}
                </h3>
                <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5, margin: '0 0 14px' }}>
                  {isRu
                    ? 'Ссылка уже содержит зашифрованный квест в #gift=… — её можно отправить прямо сейчас в Telegram или вложить в QR на открытке.'
                    : 'Your link encodes the personalized quest right in #gift=… — send it in chat or print as a QR on a physical card.'}
                </p>

                <div className="w2-actions">
                  <button
                    type="button"
                    className="m-btn m-btn-primary m-btn-full"
                    onClick={() => {
                      setMode('unwrap');
                      setOpened(false);
                      setCardIdx(0);
                    }}
                  >
                    {isRu ? '💌 Открыть как получатель' : '💌 Preview Gift Unwrap'}
                  </button>
                  <button
                    type="button"
                    className="m-btn m-btn-ghost m-btn-full"
                    onClick={copyLink}
                  >
                    {copied
                      ? isRu
                        ? '✓ Ссылка-подарок скопирована!'
                        : '✓ Gift link copied!'
                      : isRu
                      ? 'Скопировать ссылку-подарок (#gift=...)'
                      : 'Copy shareable gift link (#gift=...)'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="w2-envelope-wrap">
            {!opened ? (
              <div className="w2-envelope">
                <span className="w2-gift-memory-badge">{isRu ? occObj.ru : occObj.en}</span>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 34, margin: '8px 0 10px' }}>
                  {isRu
                    ? payload.to + ', тебе пришёл секретный вечер от ' + payload.from
                    : payload.to + ', a secret evening from ' + payload.from + ' awaits'}
                </h2>
                <p style={{ fontSize: 14, color: '#d8c9d6', margin: '0 0 6px' }}>
                  {isRu
                    ? 'Нажми на сургучную печать, чтобы открыть персональную колоду.'
                    : 'Tap the wax seal to unwrap your personalized deck.'}
                </p>
                <button
                  type="button"
                  className="w2-wax-seal"
                  onClick={() => setOpened(true)}
                  aria-label={isRu ? 'Открыть конверт' : 'Open envelope'}
                >
                  YY
                </button>
                <div style={{ fontSize: 12, color: '#fde68a' }}>
                  {isRu ? 'Нажми, чтобы распечатать' : 'Tap to break the seal'}
                </div>
              </div>
            ) : (
              <div className="m-card" style={{ textAlign: 'center' }}>
                <span className="w2-gift-memory-badge">
                  ✦ {isRu ? 'Подарок от ' + payload.from + ' · ' + occObj.ru : 'Gift from ' + payload.from + ' · ' + occObj.en}
                </span>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 30, margin: '4px 0 6px' }}>
                  {isRu ? 'Вечер для ' + payload.to + ' и ' + payload.from : 'An Evening for ' + payload.to + ' & ' + payload.from}
                </h2>

                {giftDeck[cardIdx] && (
                  <div className="w2-gift-card">
                    <span className="w2-gift-memory-badge">
                      {giftDeck[cardIdx].isMemory
                        ? isRu
                          ? '💛 Ваше личное воспоминание'
                          : '💛 Your Custom Memory'
                        : isRu
                        ? 'Карточка YesYes · ' + (cardIdx + 1) + '/' + giftDeck.length
                        : 'YesYes Card · ' + (cardIdx + 1) + '/' + giftDeck.length}
                    </span>
                    <p style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 25, lineHeight: 1.28, margin: 0, color: '#fff' }}>
                      {giftDeck[cardIdx].text}
                    </p>
                  </div>
                )}

                <div className="w2-actions" style={{ justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="m-btn m-btn-ghost"
                    onClick={() => setCardIdx((i) => (i + 1) % giftDeck.length)}
                  >
                    {isRu ? 'Следующая карточка →' : 'Next card →'}
                  </button>
                  <a href={gameHref(geo.lang, 'room')} className="m-btn m-btn-primary">
                    {isRu ? 'Играть вместе на 2 телефонах →' : 'Play together on 2 phones →'}
                  </a>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
