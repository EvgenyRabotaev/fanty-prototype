'use client';

import React, { useMemo, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import {
  AdaptivePricingStrip,
  GeoVpnTester,
  VariantTopBar,
} from '../../../components/variants/GeoVpnTester';
import { gameHref, getVibeDeck, type VibeId } from '../../../lib/variant-cards';

const VIBES: { id: VibeId; emoji: string; ru: string; en: string }[] = [
  { id: 'romance', emoji: '✨', ru: 'Романтика', en: 'Romance' },
  { id: 'flirt', emoji: '💋', ru: 'Флирт', en: 'Flirt' },
  { id: 'hot', emoji: '🔥', ru: 'Погорячее', en: 'Spicy' },
  { id: 'talk', emoji: '🌙', ru: 'Разговор', en: 'Deep Talk' },
];

export default function PlayVariantPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';

  const [vibe, setVibe] = useState<VibeId>('flirt');
  const [index, setIndex] = useState(0);
  const [doneCount, setDoneCount] = useState(0);
  const [turn, setTurn] = useState<0 | 1>(0);
  const [nameA, setNameA] = useState('');
  const [nameB, setNameB] = useState('');

  const deck = useMemo(() => getVibeDeck(vibe), [vibe]);
  const card = deck[index % deck.length];

  const selectVibe = (next: VibeId) => {
    setVibe(next);
    setIndex(0);
  };

  const activeName =
    turn === 0
      ? nameA.trim() || (isRu ? 'Игрок 1' : 'Player 1')
      : nameB.trim() || (isRu ? 'Игрок 2' : 'Player 2');

  const partnerName =
    turn === 0
      ? nameB.trim() || (isRu ? 'партнёра' : 'your partner')
      : nameA.trim() || (isRu ? 'партнёра' : 'your partner');

  const advance = (completed: boolean) => {
    if (completed) setDoneCount((c) => c + 1);
    setIndex((i) => (i + 1) % deck.length);
    setTurn((t) => (t === 0 ? 1 : 0));
  };

  return (
    <div className="v-page v-play">
      <VariantTopBar geo={geo} theme="play" current="play" />

      <main className="v-container play-wrap">
        {/* Compact Play-First Header */}
        <section className="play-head">
          <div className="play-head-row">
            <span className="play-live-pill">
              ● {isRu ? 'Старт за 10 секунд · без регистрации' : '10-sec start · zero signup'}
            </span>
            <span className="play-score">
              {isRu ? `Выполнено: ${doneCount}` : `Done: ${doneCount}`}
            </span>
          </div>
          <h1 className="play-h1">
            {isRu ? 'Выбери настроение и тяни карту' : 'Pick tonight’s vibe and draw'}
          </h1>

          {/* Vibe Selector */}
          <div className="play-vibes" role="tablist">
            {VIBES.map((v) => (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={vibe === v.id}
                className={`play-vibe-btn ${vibe === v.id ? 'is-active' : ''}`}
                onClick={() => selectVibe(v.id)}
              >
                <span>{v.emoji}</span>
                <span>{isRu ? v.ru : v.en}</span>
              </button>
            ))}
          </div>

          {/* Optional Quick Partner Names */}
          <div className="play-names">
            <input
              type="text"
              value={nameA}
              onChange={(e) => setNameA(e.target.value)}
              placeholder={isRu ? 'Твоё имя (опционально)' : 'Your name (optional)'}
              maxLength={24}
            />
            <input
              type="text"
              value={nameB}
              onChange={(e) => setNameB(e.target.value)}
              placeholder={isRu ? 'Имя партнёра' : 'Partner’s name'}
              maxLength={24}
            />
          </div>
        </section>

        {/* Playable Live Mini-Deck Stage */}
        <section className="play-stage">
          <div className="play-deck-card">
            <div className="play-card-top">
              <span className="play-turn-badge">
                {isRu ? `Ход: ${activeName}` : `Turn: ${activeName}`}
              </span>
              <span className="play-card-num">
                {(index % deck.length) + 1} / {deck.length}
              </span>
            </div>

            <div className="play-card-body">
              <div className="play-card-cat">
                {card.category}
                {card.timer_sec ? ` · ⏱ ${Math.round(card.timer_sec / 60)} ${isRu ? 'мин' : 'min'}` : ''}
              </div>
              <p className="play-card-text">{isRu ? card.text_ru : card.text_en}</p>
              {(nameA.trim() || nameB.trim()) && (
                <div className="play-card-hint">
                  {isRu ? `Для ${activeName} → ${partnerName}` : `${activeName} → ${partnerName}`}
                </div>
              )}
            </div>

            <div className="play-actions">
              <button
                type="button"
                className="play-act-done"
                onClick={() => advance(true)}
              >
                ✓ {isRu ? 'Выполнили' : 'Done'}
              </button>
              <button
                type="button"
                className="play-act-next"
                onClick={() => advance(false)}
              >
                {isRu ? 'Следующая →' : 'Next →'}
              </button>
              <button
                type="button"
                className="play-act-skip"
                onClick={() => setIndex((i) => (i + 1) % deck.length)}
              >
                {isRu ? 'Пропустить' : 'Skip'}
              </button>
            </div>
          </div>

          {/* 1-Tap Upgrade to Full 2-Phone Secret Room */}
          <div className="play-room-banner">
            <div>
              <strong>
                {isRu
                  ? 'Хотите играть с тайным опросом на двух телефонах?'
                  : 'Want the full secret desire survey on two phones?'}
              </strong>
              <p>
                {isRu
                  ? 'Каждый отмечает желания на своём экране — в колоду попадут только ваши совпадения.'
                  : 'Answer privately on separate phones — only mutual matches enter your deck.'}
              </p>
            </div>
            <div className="play-room-btns">
              <a href={gameHref(geo.lang, 'room')} className="play-btn-room">
                {isRu ? 'Открыть комнату на 2 телефона' : 'Open 2-Phone Room'}
              </a>
              <a href={gameHref(geo.lang)} className="play-btn-full">
                {isRu ? 'Полная игра (340 карт)' : 'Full Game (340 cards)'}
              </a>
            </div>
          </div>
        </section>

        <AdaptivePricingStrip geo={geo} tone="play" />
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
