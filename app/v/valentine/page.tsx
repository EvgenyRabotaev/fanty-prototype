'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import { cardsByLevel, gameHref } from '../../../lib/variant-cards';
import { downloadDataUrl, renderStoryCardDataUrl } from '../../../lib/story-card';

interface QuestStep {
  act: 0 | 1 | 2;
  badgeRu: string;
  badgeEn: string;
  textRu: string;
  textEn: string;
  timerSec: number;
}

export default function ValentineQuestPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';
  const isRub = geo.currency === 'RUB';

  const steps: QuestStep[] = useMemo(() => {
    const n = cardsByLevel('nezhno');
    const t = cardsByLevel('teplo');
    const g = cardsByLevel('goryacho');
    const s = cardsByLevel('smelo');
    return [
      {
        act: 0,
        badgeRu: 'Акт 1 · Свидание',
        badgeEn: 'Act 1 · Warmth',
        textRu: n[0]?.text_ru || 'Назовите по три мелочи, которые вы особенно цените друг в друге.',
        textEn: n[0]?.text_en || 'Name three small things you truly appreciate about each other.',
        timerSec: 90,
      },
      {
        act: 0,
        badgeRu: 'Акт 1 · Комплимент',
        badgeEn: 'Act 1 · Compliment',
        textRu: n[1]?.text_ru || 'Опиши вслух деталь, которая прямо сейчас особенно притягивает в партнёре.',
        textEn: n[1]?.text_en || 'Describe one detail about your partner that draws you in right now.',
        timerSec: 60,
      },
      {
        act: 1,
        badgeRu: 'Акт 2 · Прикосновения',
        badgeEn: 'Act 2 · Touch',
        textRu: t[0]?.text_ru || 'Минуту медленно проводи кончиками пальцев по плечам и шее партнёра без слов.',
        textEn: t[0]?.text_en || 'Spend a slow minute tracing your partner’s shoulders and neck in silence.',
        timerSec: 60,
      },
      {
        act: 1,
        badgeRu: 'Акт 2 · Флирт',
        badgeEn: 'Act 2 · Flirt',
        textRu: t[2]?.text_ru || 'Шепни партнёру на ухо, какой момент этого вечера ты ждёшь больше всего.',
        textEn: t[2]?.text_en || 'Whisper in your partner’s ear which moment of tonight you are looking forward to most.',
        timerSec: 45,
      },
      {
        act: 2,
        badgeRu: 'Акт 3 · Искра 18+',
        badgeEn: 'Act 3 · The Spark 18+',
        textRu: g[0]?.text_ru || 'Две минуты полного внимания: один ведёт ритм, второй просто наслаждается с закрытыми глазами.',
        textEn: g[0]?.text_en || 'Two minutes of undivided focus: one sets the pace while the other enjoys with eyes closed.',
        timerSec: 120,
      },
      {
        act: 2,
        badgeRu: 'Акт 3 · Финал вечера',
        badgeEn: 'Act 3 · Finale 18+',
        textRu: s[0]?.text_ru || 'Выберите по одному желанию на остаток ночи и обменяйтесь ими шёпотом.',
        textEn: s[0]?.text_en || 'Each choose one desire for the rest of tonight and trade them in a whisper.',
        timerSec: 120,
      },
    ];
  }, []);

  const [stepIdx, setStepIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(steps[0].timerSec);
  const [running, setRunning] = useState(false);

  // Paywall demo state
  const [unlockedDemo, setUnlockedDemo] = useState(false);

  // Story card state
  const [nameA, setNameA] = useState(isRu ? 'Женя' : 'Alex');
  const [nameB, setNameB] = useState(isRu ? 'Вика' : 'Sam');
  const [matchPct, setMatchPct] = useState(92);
  const [storyUrl, setStoryUrl] = useState('');

  const step = steps[stepIdx];

  useEffect(() => {
    setTimeLeft(step.timerSec);
    setRunning(false);
  }, [step]);

  useEffect(() => {
    if (!running || timeLeft <= 0) {
      if (timeLeft <= 0) setRunning(false);
      return;
    }
    const id = window.setInterval(() => setTimeLeft((t) => (t <= 1 ? 0 : t - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, timeLeft]);

  useEffect(() => {
    const url = renderStoryCardDataUrl({
      eyebrow: isRu ? 'ОТКРЫТКА ВЕЧЕРА · 14 ФЕВРАЛЯ' : 'TONIGHT’S VIBE CARD · VALENTINE’S',
      namesLine: `${nameA || 'A'} + ${nameB || 'B'}`,
      metricLabel: isRu ? 'Совпадение желаний' : 'Desire Match',
      metricValue: `${matchPct}%`,
      title: isRu ? 'Вечер 90 минут пройден' : '90-Minute Quest Complete',
      subtitle: isRu
        ? 'Без спойлеров — только тёплая атмосфера, 9 совпавших желаний и свой ритм на двоих.'
        : 'Zero spoilers — just warm chemistry, 9 matched desires, and a night made for two.',
      tags: isRu ? ['Тепло', 'Флирт', 'Искра 18+'] : ['Warmth', 'Flirt', 'Spark 18+'],
      badgeText: isRu ? '★ Идеальный вечер вдвоём' : '★ Date Night Unlocked',
      footerNote: isRu ? 'Пройдите свой тайный опрос на' : 'Play your private couples deck at',
      palette: 'valentine',
    });
    setStoryUrl(url);
  }, [isRu, nameA, nameB, matchPct]);

  const acts = [
    { idx: 0, ru: 'Акт 1: Тепло и разговор', en: 'Act 1: Warmth & Talk', startStep: 0 },
    { idx: 1, ru: 'Акт 2: Флирт и касания', en: 'Act 2: Flirt & Touch', startStep: 2 },
    { idx: 2, ru: 'Акт 3: Искра (18+)', en: 'Act 3: The Spark (18+)', startStep: 4 },
  ];

  const progressPct = Math.round(((stepIdx + 1) / steps.length) * 100);

  return (
    <div className="m-page is-valentine">
      <VariantTopBar geo={geo} theme="noir" current="valentine" />

      <main className="m-container">
        <section className="m-hero">
          <span className="m-eyebrow">
            {isRu ? 'Режим 03 · Флагман к 14 февраля' : 'Mode 03 · Valentine’s Flagship'}
          </span>
          <h1>{isRu ? 'Вечер 14 февраля · Квест 90 минут' : 'Valentine’s 90-Min Quest'}</h1>
          <p>
            {isRu
              ? 'Готовый сценарий свидания из 3 актов + прототип пейволла на экране совпадений и генератор «Открытки вечера» для Stories без спойлеров.'
              : 'Guided 3-act date night + interactive Results-Screen Paywall prototype + spoiler-free 1080×1920 Stories card generator.'}
          </p>
        </section>

        {/* 1. Guided 3-Act Quest */}
        <section className="m-card">
          <div className="val-acts">
            {acts.map((a) => (
              <button
                key={a.idx}
                type="button"
                className={`val-act-btn ${step.act === a.idx ? 'is-on' : ''}`}
                onClick={() => setStepIdx(a.startStep)}
              >
                <div className="val-act-num">0{a.idx + 1}</div>
                <div className="val-act-title">{isRu ? a.ru : a.en}</div>
              </button>
            ))}
          </div>

          <div className="val-progress-track">
            <div className="val-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="ldr-card-display" style={{ marginTop: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#fda4af', textTransform: 'uppercase' }}>
                {isRu ? step.badgeRu : step.badgeEn}
              </span>
              <span style={{ fontSize: 12, color: '#cfc5dc' }}>
                {stepIdx + 1} / {steps.length}
              </span>
            </div>

            <p className="ldr-card-text">{isRu ? step.textRu : step.textEn}</p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div className="m-timer-bar">
                <span className="m-timer-digits">
                  {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  className="m-btn m-btn-ghost"
                  style={{ padding: '6px 12px', fontSize: 12 }}
                  onClick={() => setRunning((r) => !r)}
                >
                  {running ? (isRu ? 'Пауза' : 'Pause') : isRu ? '▶ Таймер' : '▶ Timer'}
                </button>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="m-btn m-btn-ghost"
                  style={{ padding: '10px 14px', fontSize: 13 }}
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="m-btn m-btn-primary"
                  style={{ padding: '10px 18px', fontSize: 13 }}
                  onClick={() => setStepIdx((i) => (i + 1) % steps.length)}
                >
                  {stepIdx === steps.length - 1
                    ? isRu
                      ? 'Сначала ↺'
                      : 'Restart ↺'
                    : isRu
                    ? 'Следующий шаг →'
                    : 'Next step →'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Results-Screen Paywall Prototype */}
        <section className="m-card paywall-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="m-eyebrow" style={{ marginBottom: 0 }}>
              {isRu ? 'Прототип монетизации · Пейволл на совпадениях' : 'Monetization Demo · Match-Screen Paywall'}
            </span>
            <button
              type="button"
              className="m-btn m-btn-ghost"
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => geo.setCurrency(isRub ? 'EUR' : 'RUB')}
            >
              {isRub ? '₽ → € (переключить)' : '€ → ₽ (switch)'}
            </button>
          </div>

          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 28, margin: '12px 0 6px' }}>
            {isRu
              ? 'Опрос пройден! У вас 9 совпадений 💘'
              : 'Survey complete! You matched on 9 desires 💘'}
          </h2>
          <p style={{ margin: 0, fontSize: 14, color: '#dfd6ea', lineHeight: 1.5 }}>
            {isRu
              ? '4 карточки из «Нежно» уже открыты бесплатно. Ещё 5 совпадений из «Горячо» и «Смело» ждут вас на этот вечер.'
              : '4 Tender cards are unlocked free. 5 more mutual matches from Hot & Bold are waiting for tonight.'}
          </p>

          <div className="paywall-matches">
            <div className="paywall-stat">
              <strong>4 / 4</strong>
              <span>{isRu ? 'Нежно · открыто бесплатно' : 'Tender · unlocked free'}</span>
            </div>
            <div className="paywall-stat" style={{ borderColor: unlockedDemo ? '#34d399' : 'rgba(251,113,133,0.45)' }}>
              <strong>{unlockedDemo ? '5 / 5 🔓' : '5 🔒'}</strong>
              <span>
                {unlockedDemo
                  ? isRu
                    ? 'Горячо/Смело · открыто (демо)'
                    : 'Hot/Bold · unlocked (demo)'
                  : isRu
                  ? 'Горячо и Смело · открыть на вечер'
                  : 'Hot & Bold · unlock for tonight'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {(isRub
              ? ['СБП', 'Карты РФ (МИР/Visa/MC)', 'Lava.top', 'Telegram Stars']
              : ['Visa / Mastercard', 'Apple Pay', 'Google Pay', 'Telegram Stars']
            ).map((rail) => (
              <span
                key={rail}
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '5px 10px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.08)',
                  color: '#f4f1f8',
                }}
              >
                {rail}
              </span>
            ))}
          </div>

          <button
            type="button"
            className="m-btn m-btn-primary m-btn-full"
            onClick={() => setUnlockedDemo((v) => !v)}
          >
            {unlockedDemo
              ? isRu
                ? '✓ Демо-доступ открыт (нажми, чтобы вернуть пейволл)'
                : '✓ Demo Unlocked (tap to reset paywall)'
              : isRub
              ? isRu
                ? 'Открыть 5 совпадений на вечер · 199 ₽'
                : 'Unlock 5 tonight matches · 199 ₽'
              : isRu
              ? 'Открыть 5 совпадений на вечер · €3.99'
              : 'Unlock 5 tonight matches · €3.99'}
          </button>
        </section>

        {/* 3. Stories Vibe Card PNG Generator */}
        <section className="m-card">
          <span className="m-eyebrow">
            {isRu ? 'Виральный шаринг · 1080×1920 Stories' : 'Viral Share · 1080×1920 Stories'}
          </span>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 28, margin: '4px 0 8px' }}>
            {isRu ? '«Открытка вечера» без спойлеров' : 'Tonight’s Vibe Card (No Spoilers)'}
          </h2>
          <p style={{ margin: '0 0 18px', fontSize: 14, color: '#c4b8d1' }}>
            {isRu
              ? 'Генерирует красивую вертикальную PNG-карточку прямо в браузере (HTML5 Canvas) — пары делятся в Instagram Stories и Telegram, не раскрывая личных заданий.'
              : 'Renders a crisp vertical PNG right in the browser (HTML5 Canvas) so couples can share their vibe in Stories without revealing private prompts.'}
          </p>

          <div className="story-preview-wrap">
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
                <div>
                  <label className="m-label" htmlFor="val-name-a">
                    {isRu ? 'Имя 1' : 'Partner 1'}
                  </label>
                  <input
                    id="val-name-a"
                    className="m-input"
                    value={nameA}
                    onChange={(e) => setNameA(e.target.value)}
                    maxLength={18}
                  />
                </div>
                <div>
                  <label className="m-label" htmlFor="val-name-b">
                    {isRu ? 'Имя 2' : 'Partner 2'}
                  </label>
                  <input
                    id="val-name-b"
                    className="m-input"
                    value={nameB}
                    onChange={(e) => setNameB(e.target.value)}
                    maxLength={18}
                  />
                </div>
              </div>

              <label className="m-label" htmlFor="val-match">
                {isRu ? `Процент совпадений: ${matchPct}%` : `Match score: ${matchPct}%`}
              </label>
              <input
                id="val-match"
                type="range"
                min={68}
                max={99}
                value={matchPct}
                onChange={(e) => setMatchPct(Number(e.target.value))}
                className="lov-slider"
                style={{ marginBottom: 16 }}
              />

              <button
                type="button"
                className="m-btn m-btn-primary m-btn-full"
                onClick={() => storyUrl && downloadDataUrl(storyUrl, 'yesyes-valentine-story.png')}
                disabled={!storyUrl}
              >
                ⬇ {isRu ? 'Скачать для Stories (PNG 1080×1920)' : 'Download Card for Stories (PNG)'}
              </button>

              <div style={{ marginTop: 12, textAlign: 'center' }}>
                <a href={gameHref(geo.lang, 'room')} style={{ color: '#f9a8d4', fontSize: 13, fontWeight: 600 }}>
                  {isRu ? 'Или сразу открыть комнату на 2 телефона →' : 'Or launch a 2-phone room →'}
                </a>
              </div>
            </div>

            <div>
              {storyUrl && (
                <img
                  src={storyUrl}
                  alt={isRu ? 'Превью открытки вечера' : 'Tonight vibe card preview'}
                  className="story-preview-img"
                />
              )}
            </div>
          </div>
        </section>
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
