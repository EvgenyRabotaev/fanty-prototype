'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import { gameHref, type LevelId } from '../../../lib/variant-cards';

interface DiceFace {
  icon: string;
  ru: string;
  en: string;
  sec?: number;
}

const LEVELS: { id: LevelId; ru: string; en: string }[] = [
  { id: 'nezhno', ru: 'Нежно', en: 'Tender' },
  { id: 'teplo', ru: 'Тепло', en: 'Warm' },
  { id: 'goryacho', ru: 'Горячо', en: 'Hot' },
  { id: 'smelo', ru: 'Смело', en: 'Bold' },
];

const FACES: Record<LevelId, { action: DiceFace[]; focus: DiceFace[]; mood: DiceFace[] }> = {
  nezhno: {
    action: [
      { icon: '✨', ru: 'Нежный комплимент', en: 'Whisper a compliment' },
      { icon: '🤲', ru: 'Медленно погладить', en: 'Slowly stroke' },
      { icon: '💋', ru: 'Лёгкий поцелуй', en: 'Soft kiss' },
      { icon: '🫂', ru: 'Крепко обнять', en: 'Hold close' },
      { icon: '👀', ru: 'Смотреть в глаза', en: 'Hold eye contact' },
      { icon: '🌬️', ru: 'Шепнуть на ухо', en: 'Whisper softly' },
    ],
    focus: [
      { icon: '🖐️', ru: 'Ладони и пальцы', en: 'Hands & fingers' },
      { icon: '💫', ru: 'Плечи', en: 'Shoulders' },
      { icon: '🌸', ru: 'Щека и висок', en: 'Cheek & temple' },
      { icon: '🤍', ru: 'Шея сбоку', en: 'Side of the neck' },
      { icon: '✨', ru: 'Запястье', en: 'Wrist' },
      { icon: '🫶', ru: 'Спина', en: 'Upper back' },
    ],
    mood: [
      { icon: '⏱️', ru: '30 сек · без слов', en: '30 sec · no words', sec: 30 },
      { icon: '🕯️', ru: '60 сек · медленно', en: '60 sec · slowly', sec: 60 },
      { icon: '🌙', ru: '45 сек · с закрытыми глазами', en: '45 sec · eyes closed', sec: 45 },
      { icon: '🎵', ru: '90 сек · в тишине', en: '90 sec · in silence', sec: 90 },
    ],
  },
  teplo: {
    action: [
      { icon: '💋', ru: 'Долгий поцелуй', en: 'Lingering kiss' },
      { icon: '💆', ru: 'Тёплый массаж', en: 'Warm massage' },
      { icon: '🪶', ru: 'Касаться кончиками пальцев', en: 'Fingertip trace' },
      { icon: '🔥', ru: 'Дышать совсем рядом', en: 'Warm breath close' },
      { icon: '🌹', ru: 'Медленно провести губами', en: 'Brush with lips' },
      { icon: '✨', ru: 'Вести руку партнёра', en: 'Guide partner’s hand' },
    ],
    focus: [
      { icon: '🦢', ru: 'Шея и ключицы', en: 'Neck & collarbones' },
      { icon: '💋', ru: 'Губы', en: 'Lips' },
      { icon: '🌙', ru: 'Талия', en: 'Waist' },
      { icon: '✨', ru: 'Вдоль позвоночника', en: 'Along the spine' },
      { icon: '🫶', ru: 'За ухом', en: 'Behind the ear' },
      { icon: '🔥', ru: 'Внутренняя сторона рук', en: 'Inner arms' },
    ],
    mood: [
      { icon: '⏱️', ru: '45 сек · нежно', en: '45 sec · softly', sec: 45 },
      { icon: '🕯️', ru: '60 сек · в полумраке', en: '60 sec · dim light', sec: 60 },
      { icon: '💓', ru: '90 сек · не торопясь', en: '90 sec · unhurried', sec: 90 },
      { icon: '✨', ru: '60 сек · с паузами', en: '60 sec · with pauses', sec: 60 },
    ],
  },
  goryacho: {
    action: [
      { icon: '🔥', ru: 'Страстный поцелуй', en: 'Deep kiss' },
      { icon: '💫', ru: 'Лёгкое покусывание', en: 'Gentle nibble' },
      { icon: '🕯️', ru: 'Медленный массаж с нажимом', en: 'Deep slow massage' },
      { icon: '💋', ru: 'Дорожка из поцелуев', en: 'Trail of kisses' },
      { icon: '🌬️', ru: 'Горячий шёпот', en: 'Intense whisper' },
      { icon: '🫶', ru: 'Прижать к себе', en: 'Pull close' },
    ],
    focus: [
      { icon: '🔥', ru: 'Шея и плечи', en: 'Neck & shoulders' },
      { icon: '🌙', ru: 'Поясница', en: 'Lower back' },
      { icon: '✨', ru: 'Бёдра', en: 'Hips & thighs' },
      { icon: '💋', ru: 'Губы и подбородок', en: 'Lips & jawline' },
      { icon: '🌹', ru: 'Ключицы и грудь', en: 'Collarbones & chest' },
      { icon: '💫', ru: 'Твоя любимая точка', en: 'Partner’s favorite spot' },
    ],
    mood: [
      { icon: '🔥', ru: '60 сек · без рук у партнёра', en: '60 sec · partner hands off', sec: 60 },
      { icon: '🕯️', ru: '90 сек · с повязкой / закрыв глаза', en: '90 sec · eyes closed', sec: 90 },
      { icon: '💓', ru: '60 сек · меняя темп', en: '60 sec · changing tempo', sec: 60 },
      { icon: '🌙', ru: '120 сек · полный фокус', en: '120 sec · full focus', sec: 120 },
    ],
  },
  smelo: {
    action: [
      { icon: '⚡', ru: 'Полный контроль на раунд', en: 'Take full lead' },
      { icon: '💋', ru: 'Медленно дразнить, не спеша', en: 'Slowly tease' },
      { icon: '🔥', ru: 'Прошептать смелое желание', en: 'Whisper a bold desire' },
      { icon: '🕯️', ru: 'Вести игру в своём ритме', en: 'Set the rhythm' },
      { icon: '✨', ru: 'Снять 1 деталь одежды', en: 'Remove 1 layer' },
      { icon: '🌹', ru: 'Поцеловать там, куда укажет', en: 'Kiss where they point' },
    ],
    focus: [
      { icon: '🌙', ru: 'Выбор ведущего', en: 'Leader’s choice' },
      { icon: '🔥', ru: 'Шея, ключицы и ниже', en: 'Neck, collarbones & lower' },
      { icon: '💫', ru: 'Спина и бёдра', en: 'Back & hips' },
      { icon: '💋', ru: 'Самая чувствительная зона', en: 'Most sensitive spot' },
      { icon: '✨', ru: 'Запястья и талия', en: 'Wrists & waist' },
      { icon: '🌹', ru: 'Вся линия тела', en: 'Full silhouette' },
    ],
    mood: [
      { icon: '🔥', ru: '90 сек · без смеха и слов', en: '90 sec · no words', sec: 90 },
      { icon: '⚡', ru: '120 сек · только «да» или «стоп»', en: '120 sec · yes or pause', sec: 120 },
      { icon: '🕯️', ru: '90 сек · глаза закрыты', en: '90 sec · blindfolded / closed', sec: 90 },
      { icon: '💓', ru: '60 сек · на грани', en: '60 sec · slow tension', sec: 60 },
    ],
  },
};

export default function PassionDicePage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';

  const [level, setLevel] = useState<LevelId>('teplo');
  const [indices, setIndices] = useState<[number, number, number]>([0, 0, 0]);
  const [locked, setLocked] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [rolling, setRolling] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [rollCount, setRollCount] = useState(0);

  // Countdown timer
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const rollTimeoutRef = useRef<number | null>(null);

  const pool = FACES[level];
  const currentAction = pool.action[indices[0] % pool.action.length];
  const currentFocus = pool.focus[indices[1] % pool.focus.length];
  const currentMood = pool.mood[indices[2] % pool.mood.length];

  useEffect(() => {
    setTimeLeft(currentMood.sec ?? 60);
    setTimerRunning(false);
  }, [currentMood]);

  useEffect(() => {
    if (!timerRunning) return;
    if (timeLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 0 : t - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timeLeft]);

  useEffect(() => {
    return () => {
      if (rollTimeoutRef.current) window.clearTimeout(rollTimeoutRef.current);
    };
  }, []);

  const triggerRoll = (onlyIndex?: 0 | 1 | 2) => {
    const nextRolling: [boolean, boolean, boolean] =
      onlyIndex !== undefined
        ? [onlyIndex === 0, onlyIndex === 1, onlyIndex === 2]
        : [!locked[0], !locked[1], !locked[2]];

    if (!nextRolling[0] && !nextRolling[1] && !nextRolling[2]) return;

    setRolling(nextRolling);
    setTimerRunning(false);

    if (rollTimeoutRef.current) window.clearTimeout(rollTimeoutRef.current);
    rollTimeoutRef.current = window.setTimeout(() => {
      setIndices((prev) => [
        nextRolling[0] ? Math.floor(Math.random() * pool.action.length) : prev[0],
        nextRolling[1] ? Math.floor(Math.random() * pool.focus.length) : prev[1],
        nextRolling[2] ? Math.floor(Math.random() * pool.mood.length) : prev[2],
      ]);
      setRolling([false, false, false]);
      setRollCount((c) => c + 1);
    }, 560);
  };

  const toggleLock = (idx: 0 | 1 | 2) => {
    setLocked((prev) => {
      const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
      next[idx] = !next[idx];
      return next;
    });
  };

  const fmtTime = (s: number) => {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const isAnyRolling = rolling[0] || rolling[1] || rolling[2];

  return (
    <div className="m-page">
      <VariantTopBar geo={geo} theme="noir" current="dice" />

      <main className="m-container">
        <section className="m-hero">
          <span className="m-eyebrow">
            {isRu ? 'Режим 01 · Быстрая игра' : 'Mode 01 · Instant Play'}
          </span>
          <h1>{isRu ? 'Кубики страсти' : 'Passion Dice'}</h1>
          <p>
            {isRu
              ? 'Три 3D-кубика задают действие, зону внимания и настроение. Закрепи понравившуюся грань или перебрось один кубик.'
              : 'Three 3D dice pick the action, focus, and mood. Lock any die you like or re-roll a single die.'}
          </p>
        </section>

        <div className="m-pills" role="group" aria-label="Heat level">
          {LEVELS.map((lv) => (
            <button
              key={lv.id}
              type="button"
              className={`m-pill ${level === lv.id ? 'is-on' : ''}`}
              onClick={() => {
                setLevel(lv.id);
                setIndices([0, 0, 0]);
                setLocked([false, false, false]);
              }}
            >
              {isRu ? lv.ru : lv.en}
            </button>
          ))}
        </div>

        <section className="m-card">
          <div className="dice-stage">
            {(
              [
                { idx: 0 as const, capRu: 'Действие', capEn: 'Action', face: currentAction },
                { idx: 1 as const, capRu: 'Зона / Фокус', capEn: 'Focus', face: currentFocus },
                { idx: 2 as const, capRu: 'Время / Стиль', capEn: 'Duration', face: currentMood },
              ] as const
            ).map((item) => (
              <div key={item.idx} className="die-slot">
                <span className="die-caption">{isRu ? item.capRu : item.capEn}</span>
                <button
                  type="button"
                  className={`die-cube ${rolling[item.idx] ? 'is-rolling' : ''} ${
                    locked[item.idx] ? 'is-locked' : ''
                  }`}
                  onClick={() => triggerRoll(item.idx)}
                  aria-label={isRu ? `Перебросить ${item.capRu}` : `Re-roll ${item.capEn}`}
                >
                  <span className="die-icon">{item.face.icon}</span>
                  <span className="die-value">{isRu ? item.face.ru : item.face.en}</span>
                </button>
                <button
                  type="button"
                  className={`die-lock-btn ${locked[item.idx] ? 'is-locked' : ''}`}
                  onClick={() => toggleLock(item.idx)}
                >
                  {locked[item.idx]
                    ? isRu
                      ? '🔒 Закреплён'
                      : '🔒 Locked'
                    : isRu
                    ? '🔓 Свободен'
                    : '🔓 Unlocked'}
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="m-btn m-btn-primary m-btn-full"
            onClick={() => triggerRoll()}
            disabled={isAnyRolling}
          >
            🎲{' '}
            {isAnyRolling
              ? isRu
                ? 'Кубики крутятся...'
                : 'Rolling...'
              : isRu
              ? 'Бросить кубики'
              : 'Roll Dice'}
          </button>

          <div className="dice-result-box">
            <div style={{ fontSize: 12, color: '#f9a8d4', fontWeight: 700, marginBottom: 6 }}>
              {isRu
                ? `Выпало задание ${rollCount > 0 ? '#' + rollCount : '(готово к броску)'}`
                : `Current roll ${rollCount > 0 ? '#' + rollCount : '(ready to roll)'}`}
            </div>
            <p className="dice-result-text">
              {isRu
                ? `${currentAction.ru} → ${currentFocus.ru} · ${currentMood.ru}`
                : `${currentAction.en} → ${currentFocus.en} · ${currentMood.en}`}
            </p>

            <div className="m-timer-bar">
              <span className="m-timer-digits">{fmtTime(timeLeft)}</span>
              <button
                type="button"
                className="m-btn m-btn-ghost"
                style={{ padding: '7px 14px', fontSize: 13 }}
                onClick={() => {
                  if (timeLeft === 0) setTimeLeft(currentMood.sec ?? 60);
                  setTimerRunning((r) => !r);
                }}
              >
                {timerRunning
                  ? isRu
                    ? 'Пауза'
                    : 'Pause'
                  : isRu
                  ? '▶ Старт таймера'
                  : '▶ Start timer'}
              </button>
              <button
                type="button"
                className="m-btn m-btn-ghost"
                style={{ padding: '7px 12px', fontSize: 13 }}
                onClick={() => {
                  setTimerRunning(false);
                  setTimeLeft(currentMood.sec ?? 60);
                }}
              >
                ↺
              </button>
            </div>
          </div>

          <p style={{ textAlign: 'center', fontSize: 12, color: '#a59bb3', marginTop: 14, marginBottom: 0 }}>
            {isRu
              ? 'Совет: нажми прямо на любой кубик, чтобы перебросить только его.'
              : 'Tip: tap any single die directly to re-roll just that face.'}
          </p>
        </section>

        <section className="m-card" style={{ textAlign: 'center' }}>
          <p style={{ margin: '0 0 12px', fontSize: 14, color: '#cfc5dc' }}>
            {isRu
              ? 'Хочется полноценный вечер с тайным опросом на два телефона?'
              : 'Want the full evening game with a private two-phone survey?'}
          </p>
          <a href={gameHref(geo.lang, 'room')} className="m-btn m-btn-ghost">
            {isRu ? 'Открыть комнату YesYes на 2 телефона →' : 'Open 2-Phone YesYes Room →'}
          </a>
        </section>
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
