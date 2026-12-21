'use client';

import React, { useMemo, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import {
  AdaptivePricingStrip,
  GeoVpnTester,
  VariantTopBar,
} from '../../../components/variants/GeoVpnTester';
import {
  gameHref,
  getLevelSamples,
  getNoirSurveyCards,
  type LevelId,
} from '../../../lib/variant-cards';

type Answer = 'yes' | 'maybe' | 'no';

const LEVELS: { id: LevelId; ru: string; en: string; descRu: string; descEn: string }[] = [
  {
    id: 'nezhno',
    ru: '1 · Нежно',
    en: '1 · Gentle',
    descRu: 'Разговоры, взгляды, комплименты — снимаем напряжение и настраиваемся друг на друга.',
    descEn: 'Eye contact, compliments and warm talk — easing into the evening.',
  },
  {
    id: 'teplo',
    ru: '2 · Тепло',
    en: '2 · Warm',
    descRu: 'Медленные поцелуи, прикосновения, игра с паузами и близостью.',
    descEn: 'Slow kisses, lingering touch and playful tension.',
  },
  {
    id: 'goryacho',
    ru: '3 · Горячо',
    en: '3 · Hot',
    descRu: 'Повязка на глаза, шёпот, сенсорные игры и полная сосредоточенность на ощущениях.',
    descEn: 'Blindfolds, whispered directions and heightened sensory play.',
  },
  {
    id: 'smelo',
    ru: '4 · Смело',
    en: '4 · Bold',
    descRu: 'Тайные фантазии и дерзкие сценарии — только те, на которые вы оба нажали «Хочу».',
    descEn: 'Secret fantasies and daring scenes — only the ones you both said yes to.',
  },
];

export default function NoirVariantPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';

  const surveyCards = useMemo(() => getNoirSurveyCards(), []);
  const levelSamples = useMemo(() => getLevelSamples(), []);

  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [activeLevel, setActiveLevel] = useState<LevelId>('goryacho');

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === surveyCards.length;

  const setAnswer = (id: string, ans: Answer) => {
    setAnswers((prev) => ({ ...prev, [id]: ans }));
  };

  // Playful mock partner answers: partner said 'yes' to first two, 'maybe' to third
  const mockPartner: Record<string, Answer> = {
    [surveyCards[0]?.id || 'a']: 'yes',
    [surveyCards[1]?.id || 'b']: 'yes',
    [surveyCards[2]?.id || 'c']: 'maybe',
  };

  const matchedCount = surveyCards.filter((c) => {
    const mine = answers[c.id];
    const theirs = mockPartner[c.id];
    return mine && mine !== 'no' && theirs !== 'no';
  }).length;

  const hiddenNoCount = surveyCards.filter((c) => answers[c.id] === 'no').length;

  const currentLevelMeta = LEVELS.find((l) => l.id === activeLevel) || LEVELS[0];

  return (
    <div className="v-page v-noir">
      <div className="noir-glow" aria-hidden="true" />
      <VariantTopBar geo={geo} theme="noir" current="noir" />

      <main className="v-container">
        {/* Noir Hero */}
        <section className="noir-hero">
          <span className="v-eyebrow noir-eyebrow">
            {isRu ? 'YesYes · 18+ · Приватная игра для пар' : 'YesYes · 18+ · Private Couples Game'}
          </span>
          <h1 className="noir-h1">
            {isRu
              ? 'Узнайте, о чём вы оба мечтаете, но стеснялись сказать'
              : 'Discover what you both want — without ever risking an awkward “no”'}
          </h1>
          <p className="noir-lead">
            {isRu
              ? 'Тайный опрос на двух телефонах. Никто не увидит твои «нет» — в колоду на вечер попадают только ваши общие совпадения.'
              : 'A private two-phone desire survey. Nobody sees your “no” answers — only mutual matches enter tonight’s deck.'}
          </p>

          <div className="noir-cta-row">
            <a href={gameHref(geo.lang, 'room')} className="noir-btn-primary">
              {isRu ? 'Открыть тайную комнату (2 телефона)' : 'Open Secret Room (2 Phones)'}
            </a>
            <a href={gameHref(geo.lang)} className="noir-btn-ghost">
              {isRu ? 'Запустить на одном телефоне' : 'Start on One Phone'}
            </a>
          </div>
        </section>

        {/* Interactive Mini Secret-Survey Teaser */}
        <section className="noir-survey">
          <div className="noir-section-head">
            <span className="v-eyebrow noir-eyebrow">
              {isRu ? 'Мини-тизер механики' : 'Try the secret mechanic'}
            </span>
            <h2>
              {isRu
                ? 'Ответь на 3 реальные карточки — посмотри, как работает мэтч'
                : 'Answer 3 real cards to see how private matching works'}
            </h2>
          </div>

          <div className="noir-survey-grid">
            {surveyCards.map((card, i) => {
              const chosen = answers[card.id];
              return (
                <div key={card.id} className={`noir-q-card ${chosen ? 'is-answered' : ''}`}>
                  <div className="noir-q-top">
                    <span>0{i + 1} · {card.survey_tag}</span>
                    <span className="noir-q-lvl">{card.level}</span>
                  </div>
                  <p className="noir-q-text">{isRu ? card.text_ru : card.text_en}</p>
                  <div className="noir-q-btns">
                    <button
                      type="button"
                      className={chosen === 'yes' ? 'is-yes' : ''}
                      onClick={() => setAnswer(card.id, 'yes')}
                    >
                      {isRu ? 'Хочу' : 'Yes'}
                    </button>
                    <button
                      type="button"
                      className={chosen === 'maybe' ? 'is-maybe' : ''}
                      onClick={() => setAnswer(card.id, 'maybe')}
                    >
                      {isRu ? 'Может' : 'Maybe'}
                    </button>
                    <button
                      type="button"
                      className={chosen === 'no' ? 'is-no' : ''}
                      onClick={() => setAnswer(card.id, 'no')}
                    >
                      {isRu ? 'Нет' : 'No'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={`noir-match-box ${allAnswered ? 'is-ready' : ''}`}>
            {!allAnswered ? (
              <p>
                {isRu
                  ? `Отвечено ${answeredCount} из 3 — нажми «Хочу / Может / Нет» на каждой карточке, чтобы увидеть результат совпадений.`
                  : `Answered ${answeredCount} of 3 — tap Yes / Maybe / No on each card to preview your match deck.`}
              </p>
            ) : (
              <div className="noir-match-result">
                <div>
                  <div className="noir-match-kicker">
                    {isRu ? 'Симуляция совпадений с партнёром' : 'Simulated partner match result'}
                  </div>
                  <h3>
                    {isRu
                      ? `В колоду попало ${matchedCount} из 3 · Скрыто «нет»: ${hiddenNoCount}`
                      : `${matchedCount} of 3 entered your deck · Hidden “no”s: ${hiddenNoCount}`}
                  </h3>
                  <p>
                    {isRu
                      ? 'Сырые ответы удаляются сразу после сверки. Партнёр никогда не узнает, от чего ты отказался.'
                      : 'Raw answers are wiped right after matching. Your partner never sees what you declined.'}
                  </p>
                </div>
                <div className="noir-match-actions">
                  <a href={gameHref(geo.lang, 'room')} className="noir-btn-primary">
                    {isRu ? 'Пройти по-настоящему →' : 'Play for real →'}
                  </a>
                  <button
                    type="button"
                    className="noir-reset-btn"
                    onClick={() => setAnswers({})}
                  >
                    {isRu ? 'Сбросить' : 'Reset'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 4-Level Heat Explorer */}
        <section className="noir-heat">
          <div className="noir-section-head">
            <span className="v-eyebrow noir-eyebrow">
              {isRu ? '340 карточек · 4 градуса откровенности' : '340 real cards · 4 heat levels'}
            </span>
            <h2>
              {isRu ? 'Посмотри, как растёт температура вечера' : 'Explore all 4 heat levels'}
            </h2>
          </div>

          <div className="noir-tabs" role="tablist">
            {LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                role="tab"
                aria-selected={activeLevel === lvl.id}
                className={`noir-tab ${activeLevel === lvl.id ? 'is-active' : ''}`}
                onClick={() => setActiveLevel(lvl.id)}
              >
                {isRu ? lvl.ru : lvl.en}
              </button>
            ))}
          </div>

          <p className="noir-level-desc">
            {isRu ? currentLevelMeta.descRu : currentLevelMeta.descEn}
          </p>

          <div className="noir-cards-grid">
            {levelSamples[activeLevel].map((c) => (
              <article key={c.id} className="noir-sample-card">
                <div className="noir-sample-meta">
                  <span>{c.category}</span>
                  <span>{c.timer_sec ? `⏱ ${Math.round(c.timer_sec / 60)}m` : '✦'}</span>
                </div>
                <p>{isRu ? c.text_ru : c.text_en}</p>
              </article>
            ))}
          </div>
        </section>

        <AdaptivePricingStrip geo={geo} tone="noir" />
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
