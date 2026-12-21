'use client';

import React, { useMemo, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import {
  AdaptivePricingStrip,
  GeoVpnTester,
  VariantTopBar,
} from '../../../components/variants/GeoVpnTester';
import { gameHref, getWarmSamplerCards } from '../../../lib/variant-cards';

export default function WarmVariantPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';
  const cards = useMemo(() => getWarmSamplerCards(), []);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[idx % cards.length];

  const nextCard = () => {
    setFlipped(false);
    setIdx((n) => (n + 1) % cards.length);
  };

  const shuffleCard = () => {
    setFlipped(false);
    setIdx((n) => (n + 2 + Math.floor(Math.random() * (cards.length - 2))) % cards.length);
  };

  return (
    <div className="v-page v-warm">
      <VariantTopBar geo={geo} theme="warm" current="warm" />

      <main className="v-container">
        {/* Editorial Hero with Instant 3-Card Sampler */}
        <section className="warm-hero">
          <div className="warm-hero-copy">
            <span className="v-eyebrow warm-eyebrow">
              {isRu ? 'YesYes · Игра для двоих 18+' : 'YesYes · Couples Date-Night Game 18+'}
            </span>
            <h1 className="warm-h1">
              {isRu
                ? 'Тёплый вечер, в котором вы оба сказали «да»'
                : 'A warm evening built only from your mutual yeses'}
            </h1>
            <p className="warm-lead">
              {isRu
                ? 'Никакой неловкости и пошлых шаблонов. Попробуйте 3 реальные карточки прямо сейчас, а потом пройдите 2-минутный тайный опрос на двух телефонах — в колоду попадёт только то, чего хотите вы оба.'
                : 'Zero awkwardness, zero cheesy clichés. Flip 3 real cards right here, then take a 2-minute private survey on two phones — only what you both say yes to enters tonight’s deck.'}
            </p>

            <div className="warm-cta-row">
              <a href={gameHref(geo.lang, 'room')} className="warm-btn-primary">
                {isRu ? 'Создать комнату на 2 телефона' : 'Start 2-Phone Room'}
              </a>
              <a href={gameHref(geo.lang)} className="warm-btn-secondary">
                {isRu ? 'Играть на одном экране' : 'Play on One Phone'}
              </a>
            </div>

            <div className="warm-trust-row">
              <span>✓ {isRu ? 'Бесплатно сейчас' : 'Free right now'}</span>
              <span>✓ {isRu ? 'Без регистрации' : 'No signup'}</span>
              <span>✓ {isRu ? 'Ответы «нет» никто не видит' : '“No” answers stay private'}</span>
            </div>
          </div>

          {/* Instant 3-Card Interactive Sampler */}
          <div className="warm-sampler">
            <div className="warm-sampler-top">
              <span className="warm-sampler-label">
                {isRu ? 'Попробуйте прямо сейчас' : 'Try a real card right now'}
              </span>
              <span className="warm-sampler-count">
                {(idx % 3) + 1} / 3 · {card.level === 'nezhno' ? (isRu ? 'Нежно' : 'Gentle') : (isRu ? 'Тепло' : 'Warm')}
              </span>
            </div>

            <button
              type="button"
              className={`warm-card ${flipped ? 'is-flipped' : ''}`}
              onClick={() => setFlipped((f) => !f)}
            >
              <div className="warm-card-meta">
                <span>{card.category}</span>
                {card.timer_sec ? (
                  <span>⏱ {Math.round(card.timer_sec / 60)} {isRu ? 'мин' : 'min'}</span>
                ) : (
                  <span>{isRu ? 'В своём темпе' : 'At your pace'}</span>
                )}
              </div>
              <p className="warm-card-text">{isRu ? card.text_ru : card.text_en}</p>
              <div className="warm-card-foot">
                {flipped
                  ? isRu
                    ? '✓ Нравится? В полной игре такие карточки подбираются по совпадениям.'
                    : '✓ Like this vibe? In the full game, cards match both partners.'
                  : isRu
                  ? 'Нажми на карточку, чтобы отметить «Хочу»'
                  : 'Tap card to mark “Yes”'}
              </div>
            </button>

            <div className="warm-sampler-actions">
              <button type="button" className="warm-chip-btn" onClick={nextCard}>
                {isRu ? 'Следующая карточка →' : 'Next card →'}
              </button>
              <button type="button" className="warm-chip-btn is-ghost" onClick={shuffleCard}>
                {isRu ? 'Перемешать' : 'Shuffle'}
              </button>
            </div>
          </div>
        </section>

        {/* 3-Step Secret Match Mechanic */}
        <section className="warm-steps">
          <div className="warm-section-head">
            <span className="v-eyebrow warm-eyebrow">
              {isRu ? 'Как это устроено' : 'How it works'}
            </span>
            <h2>
              {isRu
                ? 'Три шага до идеального вечера вдвоём'
                : 'Three quiet steps to a better night together'}
            </h2>
          </div>

          <div className="warm-steps-grid">
            <div className="warm-step">
              <div className="warm-step-num">01</div>
              <h3>{isRu ? 'Откройте каждый на своём телефоне' : 'Open on two phones'}</h3>
              <p>
                {isRu
                  ? 'Создайте приватную комнату за секунду, отправьте ссылку партнёру и выберите длину вечера: 12, 24 или 36 карточек.'
                  : 'Create a private room in one tap, share the link with your partner, and pick tonight’s length: 12, 24, or 36 cards.'}
              </p>
            </div>
            <div className="warm-step">
              <div className="warm-step-num">02</div>
              <h3>{isRu ? 'Тайно отметьте «Хочу / Может / Нет»' : 'Privately tap Yes / Maybe / No'}</h3>
              <p>
                {isRu
                  ? 'От мягких разговоров и комплиментов до более чувственных желаний. То, на что кто-то сказал «нет», удаляется бесследно.'
                  : 'From warm conversation to deeper intimacy. Anything either partner declines disappears silently.'}
              </p>
            </div>
            <div className="warm-step">
              <div className="warm-step-num">03</div>
              <h3>{isRu ? 'Тяните фанты из ваших совпадений' : 'Draw cards from your matches'}</h3>
              <p>
                {isRu
                  ? 'Игра сама собирает плавный сценарий от «Нежно» к «Смело» — без неловких пауз и угадываний.'
                  : 'YesYes builds a smooth arc from gentle to bold — no awkward guessing, only shared energy.'}
              </p>
            </div>
          </div>
        </section>

        <AdaptivePricingStrip geo={geo} tone="warm" />
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
