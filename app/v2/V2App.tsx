'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_V2_CARDS,
  CATEGORY_ICON,
  CLASSIC_CARDS,
  HEAT_LEVELS,
  HEAT_MAP,
  HeatLevel,
  V2_NEW_CARDS,
  V2Card,
  buildEveningDeck,
  personalizeText,
} from './v2-cards';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

type View = 'home' | 'setup' | 'game' | 'finale';
type Pack = 'all' | 'v2' | 'classic';

const STORAGE_FAVS = 'yesyes_v2_favs';
const STORAGE_NAMES = 'yesyes_v2_names';

const PREVIEW_CARDS: V2Card[] = [
  V2_NEW_CARDS[0], // 1 min eye contact
  V2_NEW_CARDS[25], // 1 min kiss without hands
  V2_NEW_CARDS[50], // blindfold 2 min
  V2_NEW_CARDS[75], // 3 min control
];

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.35);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.95);
  } catch {
    // ignore audio block
  }
}

export default function V2App() {
  const [view, setView] = useState<View>('home');

  // Setup state
  const [name1, setName1] = useState('Он');
  const [name2, setName2] = useState('Она');
  const [selectedLevels, setSelectedLevels] = useState<HeatLevel[]>([
    'warmup',
    'flirt',
    'spark',
    'hot',
  ]);
  const [deckLen, setDeckLen] = useState<number>(12);
  const [pack, setPack] = useState<Pack>('all');
  const [maxSkips, setMaxSkips] = useState<number>(5);

  // Favorites (persisted)
  const [favIds, setFavIds] = useState<string[]>([]);
  const [showFavModal, setShowFavModal] = useState(false);

  // Home preview card
  const [previewIdx, setPreviewIdx] = useState(0);
  const [previewFlipped, setPreviewFlipped] = useState(false);

  // Active game state
  const [deck, setDeck] = useState<V2Card[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [turn, setTurn] = useState<0 | 1>(0);
  const [isOpen, setIsOpen] = useState(true);
  const [score, setScore] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [partnerCompleted, setPartnerCompleted] = useState<[number, number]>([0, 0]);
  const [skipsUsed, setSkipsUsed] = useState(0);
  const [skipStreak, setSkipStreak] = useState(0);
  const [softNotice, setSoftNotice] = useState<string | null>(null);
  const [sessionFavs, setSessionFavs] = useState<string[]>([]);
  const [peakHeat, setPeakHeat] = useState<HeatLevel>('warmup');
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [elapsedMin, setElapsedMin] = useState<number>(1);
  const [stoppedEarly, setStoppedEarly] = useState(false);

  // Built-in Timer state
  const [timerLeft, setTimerLeft] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerDone, setTimerDone] = useState<boolean>(false);

  // Swipe gesture state
  const dragStartX = useRef<number | null>(null);
  const [dragX, setDragX] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Load persisted favorites & names
  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem(STORAGE_FAVS);
      if (savedFavs) setFavIds(JSON.parse(savedFavs));
      const savedNames = localStorage.getItem(STORAGE_NAMES);
      if (savedNames) {
        const parsed = JSON.parse(savedNames);
        if (parsed.n1) setName1(parsed.n1);
        if (parsed.n2) setName2(parsed.n2);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVS, JSON.stringify(favIds));
    } catch {
      // ignore
    }
  }, [favIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NAMES, JSON.stringify({ n1: name1, n2: name2 }));
    } catch {
      // ignore
    }
  }, [name1, name2]);

  const currentCard: V2Card | undefined = deck[cardIndex];
  const activeHeatMeta = currentCard
    ? HEAT_MAP[currentCard.level]
    : HEAT_MAP[selectedLevels[selectedLevels.length - 1] || 'flirt'];

  // Sync accent color variable with current heat
  useEffect(() => {
    document.documentElement.style.setProperty('--v2-acc', activeHeatMeta.accent);
  }, [activeHeatMeta.accent]);

  // Reset timer whenever card changes
  useEffect(() => {
    setTimerRunning(false);
    setTimerDone(false);
    setTimerLeft(currentCard?.timerSec ?? 0);
  }, [currentCard?.id, cardIndex]);

  // Timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          setTimerDone(true);
          playSoftChime();
          if (typeof navigator !== 'undefined' && navigator.vibrate) {
            navigator.vibrate([120, 60, 120]);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const allCardsById = useMemo(() => {
    const map: Record<string, V2Card> = {};
    for (const c of ALL_V2_CARDS) map[c.id] = c;
    return map;
  }, []);

  const savedFavCards = useMemo(
    () => favIds.map((id) => allCardsById[id]).filter(Boolean),
    [favIds, allCardsById]
  );

  const sessionFavCards = useMemo(
    () => sessionFavs.map((id) => allCardsById[id]).filter(Boolean),
    [sessionFavs, allCardsById]
  );

  function toggleLevel(lv: HeatLevel) {
    setSelectedLevels((prev) => {
      if (prev.includes(lv)) {
        if (prev.length === 1) return prev; // keep at least one
        return prev.filter((x) => x !== lv);
      }
      return (['warmup', 'flirt', 'spark', 'hot'] as HeatLevel[]).filter(
        (x) => x === lv || prev.includes(x)
      );
    });
  }

  function startEvening(customDeck?: V2Card[]) {
    const built =
      customDeck && customDeck.length > 0
        ? customDeck
        : buildEveningDeck({
            selectedLevels,
            length: deckLen,
            pack,
          });
    setDeck(built);
    setCardIndex(0);
    setTurn(0);
    setIsOpen(true);
    setScore(0);
    setCompletedCount(0);
    setPartnerCompleted([0, 0]);
    setSkipsUsed(0);
    setSkipStreak(0);
    setSoftNotice(null);
    setSessionFavs([]);
    setPeakHeat(built[0]?.level || 'warmup');
    setStartedAt(Date.now());
    setStoppedEarly(false);
    setView('game');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function finishEvening(early: boolean) {
    const mins = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
    setElapsedMin(mins);
    setStoppedEarly(early);
    setTimerRunning(false);
    setView('finale');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleComplete() {
    if (!currentCard) return;
    const pts = HEAT_MAP[currentCard.level].points;
    setScore((s) => s + pts);
    setCompletedCount((c) => c + 1);
    setPartnerCompleted((prev) =>
      turn === 0 ? [prev[0] + 1, prev[1]] : [prev[0], prev[1] + 1]
    );
    setSkipStreak(0);
    setSoftNotice(null);

    if (HEAT_MAP[currentCard.level].index > HEAT_MAP[peakHeat].index) {
      setPeakHeat(currentCard.level);
    }

    if (cardIndex + 1 >= deck.length) {
      finishEvening(false);
      return;
    }

    setIsOpen(false);
    setTimerRunning(false);
    window.setTimeout(() => {
      const nextIdx = cardIndex + 1;
      setCardIndex(nextIdx);
      setTurn((t) => (t === 0 ? 1 : 0));
      if (deck[nextIdx] && HEAT_MAP[deck[nextIdx].level].index > HEAT_MAP[peakHeat].index) {
        setPeakHeat(deck[nextIdx].level);
      }
      setIsOpen(true);
    }, 220);
  }

  function handleSkipReplace() {
    if (!currentCard) return;
    if (skipsUsed >= maxSkips) return;

    const newStreak = skipStreak + 1;
    setSkipsUsed((s) => s + 1);
    setSkipStreak(newStreak);
    setTimerRunning(false);

    // Pick a replacement card not currently in deck; if 2 skips in a row, soften level by 1
    const usedIds = new Set(deck.map((c) => c.id));
    let targetLv = currentCard.level;
    if (newStreak >= 2 && HEAT_MAP[targetLv].index > 0) {
      targetLv = HEAT_LEVELS[HEAT_MAP[targetLv].index - 1].id;
      setSoftNotice('Две замены подряд — сделали следующий фант чуть мягче 🕯️');
    } else {
      setSoftNotice(null);
    }

    const pool =
      pack === 'v2' ? V2_NEW_CARDS : pack === 'classic' ? CLASSIC_CARDS : ALL_V2_CARDS;
    const candidates = pool.filter((c) => c.level === targetLv && !usedIds.has(c.id));
    const replacement =
      candidates.length > 0
        ? candidates[Math.floor(Math.random() * candidates.length)]
        : pool.find((c) => !usedIds.has(c.id));

    if (replacement) {
      setIsOpen(false);
      window.setTimeout(() => {
        setDeck((prev) => {
          const copy = [...prev];
          copy[cardIndex] = replacement;
          return copy;
        });
        setIsOpen(true);
      }, 200);
    } else if (cardIndex + 1 < deck.length) {
      setCardIndex((i) => i + 1);
      setTurn((t) => (t === 0 ? 1 : 0));
    } else {
      finishEvening(false);
    }
  }

  function toggleFav(id: string) {
    setFavIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]
    );
    if (view === 'game') {
      setSessionFavs((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]
      );
    }
  }

  // Pointer swipe handlers for 3D card
  function onPointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartX.current = e.clientX;
    setIsDragging(true);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!isDragging || dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    setDragX(Math.max(-140, Math.min(140, dx)));
  }

  function onPointerUp() {
    if (!isDragging) return;
    setIsDragging(false);
    const dx = dragX;
    setDragX(0);
    dragStartX.current = null;
    if (dx > 85) {
      handleComplete();
    } else if (dx < -85 && skipsUsed < maxSkips) {
      handleSkipReplace();
    }
  }

  const activePlayerName = (turn === 0 ? name1 : name2).trim() || (turn === 0 ? 'Игрок 1' : 'Игрок 2');
  const partnerPlayerName = (turn === 0 ? name2 : name1).trim() || (turn === 0 ? 'партнёра' : 'партнёра');
  const skipsLeft = Math.max(0, maxSkips - skipsUsed);

  const previewCard = PREVIEW_CARDS[previewIdx];

  return (
    <div className="v2-shell">
      <div className="v2-bgfx" aria-hidden="true">
        <div className="v2-orb v2-orb-1" />
        <div className="v2-orb v2-orb-2" />
        <div className="v2-grain" />
      </div>

      {/* HEADER */}
      <header className="v2-header">
        <div className="v2-header-in">
          <button
            type="button"
            className="v2-brand"
            onClick={() => setView('home')}
            aria-label="YesYes v2"
          >
            <svg width="26" height="20" viewBox="0 0 84 64" aria-hidden="true">
              <defs>
                <linearGradient id="v2g1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#f8d4c3" />
                  <stop offset="1" stopColor="#ff5c8a" />
                </linearGradient>
                <linearGradient id="v2g2" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ff85a3" />
                  <stop offset="1" stopColor="#a855f7" />
                </linearGradient>
              </defs>
              <path
                d="M30 52C10 38 10 20 21 17c5-1 9 2 9 6 0-4 4-7 9-6 11 3 11 21-9 35z"
                fill="url(#v2g1)"
              />
              <path
                d="M54 52C34 38 34 20 45 17c5-1 9 2 9 6 0-4 4-7 9-6 11 3 11 21-9 35z"
                fill="url(#v2g2)"
                opacity=".9"
              />
            </svg>
            <span className="v2-wordmark">
              Yes<em>Yes</em>
            </span>
            <span className="v2-badge-v2">v2</span>
          </button>

          <div className="v2-nav-right">
            <button
              type="button"
              className="v2-icon-pill"
              onClick={() => setShowFavModal(true)}
              aria-label="Избранное"
            >
              <span className="v2-heart-dot">♥</span>
              <span>{favIds.length}</span>
            </button>
            <a href={`${BASE}/ru/`} className="v2-icon-pill">
              Классика
            </a>
          </div>
        </div>
      </header>

      <main className="v2-main">
        {/* ==================== HOME VIEW ==================== */}
        {view === 'home' && (
          <>
            <section className="v2-hero">
              <div className="v2-hero-copy">
                <div className="v2-eyebrow">
                  <span className="v2-eyebrow-dot" />
                  <span>18+ · Премиум-издание для двоих</span>
                </div>
                <h1 className="v2-h1">
                  Вечер, который
                  <em>разгорается сам</em>
                </h1>
                <p className="v2-lead">
                  Чувственные фанты с вашими именами, плавной шкалой накала и встроенным таймером.
                  Без неловких пауз и пошлости — только вы двое.
                </p>
                <div className="v2-hero-cta">
                  <button
                    type="button"
                    className="v2-btn v2-btn-primary"
                    onClick={() => setView('setup')}
                  >
                    Настроить вечер →
                  </button>
                  <button
                    type="button"
                    className="v2-btn v2-btn-ghost"
                    onClick={() => startEvening()}
                  >
                    Быстрый старт
                  </button>
                </div>
              </div>

              <div className="v2-hero-stage">
                <div
                  className="v2-preview-wrap"
                  onClick={() => {
                    if (previewFlipped) {
                      setPreviewFlipped(false);
                      setPreviewIdx((i) => (i + 1) % PREVIEW_CARDS.length);
                    } else {
                      setPreviewFlipped(true);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setPreviewFlipped((f) => !f);
                    }
                  }}
                >
                  <div className="v2-preview-stack s2" />
                  <div className="v2-preview-stack s1" />
                  <div className={`v2-preview-card ${previewFlipped ? 'is-flipped' : ''}`}>
                    <div className="v2-card-face">
                      <div className="v2-card-top">
                        <span
                          className="v2-level-chip"
                          style={{ ['--v2-acc' as any]: HEAT_MAP[previewCard.level].accent }}
                        >
                          {HEAT_MAP[previewCard.level].emoji} {HEAT_MAP[previewCard.level].name}
                        </span>
                        <span className="v2-cat-chip">
                          {CATEGORY_ICON[previewCard.category] || '✨'} {previewCard.category}
                        </span>
                      </div>
                      <div className="v2-card-body">
                        <p className="v2-card-text">
                          {personalizeText(previewCard.text, 'партнёра')}
                        </p>
                        {previewCard.timerSec && (
                          <span className="v2-icon-pill" style={{ pointerEvents: 'none' }}>
                            ⏱ {formatTime(previewCard.timerSec)}
                          </span>
                        )}
                      </div>
                      <div className="v2-card-foot">
                        <span>{previewCard.who === 'both' ? 'Для двоих' : 'По очереди'}</span>
                        <span>440+ заданий</span>
                      </div>
                    </div>

                    <div className="v2-card-face v2-card-face-back">
                      <div className="v2-back-frame" />
                      <div style={{ fontSize: 34 }}>🕯️</div>
                      <div className="v2-wordmark" style={{ fontSize: 30 }}>
                        Yes<em>Yes</em>
                      </div>
                      <p style={{ margin: 0, fontSize: 13, color: 'var(--v2-muted)', maxWidth: 210 }}>
                        Нажми ещё раз, чтобы вытянуть следующий пример из колоды
                      </p>
                    </div>
                  </div>
                </div>
                <span className="v2-preview-hint">Нажми на карту, чтобы перевернуть</span>
              </div>
            </section>

            {/* Below the fold: 4-step heat curve */}
            <section className="v2-below">
              <p className="v2-section-label">Плавная шкала накала</p>
              <h2 className="v2-h2">От тихого тепла — к полному доверию</h2>
              <div className="v2-heat-grid">
                {HEAT_LEVELS.map((lv) => (
                  <div key={lv.id} className="v2-heat-tile">
                    <div className="v2-heat-tile-top">
                      <h3>{lv.name}</h3>
                      <span>{lv.emoji}</span>
                    </div>
                    <p>{lv.subtitle}</p>
                    <div
                      className="v2-heat-bar"
                      style={{
                        background: `linear-gradient(90deg, ${lv.accent}, transparent)`,
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* ==================== SETUP VIEW ==================== */}
        {view === 'setup' && (
          <section className="v2-setup">
            <div className="v2-view-top">
              <button
                type="button"
                className="v2-back"
                onClick={() => setView('home')}
                aria-label="Назад"
              >
                ←
              </button>
              <h1 className="v2-h2" style={{ margin: 0, fontSize: 30 }}>
                Настройка вечера
              </h1>
              <div style={{ width: 38 }} />
            </div>

            {/* 1. Partner Names */}
            <div className="v2-panel">
              <div className="v2-panel-head">
                <h2 className="v2-panel-title">Ваши имена</h2>
                <span className="v2-panel-sub">Подставятся в задания и ходы</span>
              </div>
              <div className="v2-names-row">
                <input
                  className="v2-input"
                  value={name1}
                  maxLength={20}
                  onChange={(e) => setName1(e.target.value)}
                  placeholder="Он / Имя 1"
                />
                <button
                  type="button"
                  className="v2-swap-btn"
                  title="Поменять местами"
                  onClick={() => {
                    setName1(name2);
                    setName2(name1);
                  }}
                >
                  ⇄
                </button>
                <input
                  className="v2-input"
                  value={name2}
                  maxLength={20}
                  onChange={(e) => setName2(e.target.value)}
                  placeholder="Она / Имя 2"
                />
              </div>
            </div>

            {/* 2. Heat Levels */}
            <div className="v2-panel">
              <div className="v2-panel-head">
                <h2 className="v2-panel-title">Шкала накала</h2>
                <span className="v2-panel-sub">Растёт плавно по ходу игры</span>
              </div>
              <div className="v2-heat-pills">
                {HEAT_LEVELS.map((lv) => {
                  const active = selectedLevels.includes(lv.id);
                  return (
                    <button
                      key={lv.id}
                      type="button"
                      className={`v2-heat-opt ${active ? 'active' : ''}`}
                      style={{
                        ['--opt-acc' as any]: lv.accent,
                        ['--opt-soft' as any]: lv.accentSoft,
                      }}
                      onClick={() => toggleLevel(lv.id)}
                    >
                      <div className="v2-heat-opt-top">
                        <span>
                          {lv.emoji} {lv.short}
                        </span>
                        <span>{active ? '✓' : '+'}</span>
                      </div>
                      <small>{lv.subtitle}</small>
                    </button>
                  );
                })}
              </div>
              <div className="v2-curve-bar" aria-hidden="true">
                {HEAT_LEVELS.map((lv) => (
                  <div
                    key={lv.id}
                    className={`v2-curve-seg ${selectedLevels.includes(lv.id) ? 'on' : ''}`}
                    style={{ ['--seg-acc' as any]: lv.accent }}
                  />
                ))}
              </div>
            </div>

            {/* 3. Evening Length */}
            <div className="v2-panel">
              <div className="v2-panel-head">
                <h2 className="v2-panel-title">Длительность вечера</h2>
                <span className="v2-panel-sub">Карточек в партии</span>
              </div>
              <div className="v2-pills">
                {[
                  { n: 8, t: '~15 мин' },
                  { n: 12, t: '~25 мин' },
                  { n: 18, t: '~40 мин' },
                  { n: 24, t: '~1 час' },
                ].map((opt) => (
                  <button
                    key={opt.n}
                    type="button"
                    className={`v2-pill ${deckLen === opt.n ? 'active' : ''}`}
                    onClick={() => setDeckLen(opt.n)}
                  >
                    <strong>{opt.n}</strong>
                    <span>{opt.t}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Deck Pack & Replacements */}
            <div className="v2-panel">
              <div className="v2-panel-head">
                <h2 className="v2-panel-title">Колода заданий</h2>
                <span className="v2-panel-sub">Замен на вечер: {maxSkips}</span>
              </div>
              <div className="v2-pills v2-pills-3">
                {[
                  { id: 'all' as Pack, label: 'Все', sub: '440 карт' },
                  { id: 'v2' as Pack, label: 'Новые v2', sub: '100 карт' },
                  { id: 'classic' as Pack, label: 'Классика', sub: '340 карт' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`v2-pill ${pack === p.id ? 'active' : ''}`}
                    onClick={() => setPack(p.id)}
                  >
                    <strong>{p.label}</strong>
                    <span>{p.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="v2-setup-footer">
              <button
                type="button"
                className="v2-btn v2-btn-primary"
                onClick={() => startEvening()}
              >
                Начать вечер · {deckLen} карт →
              </button>
              <p className="v2-setup-note">
                Все задания добровольные · кнопка «Стоп» всегда под рукой
              </p>
            </div>
          </section>
        )}

        {/* ==================== GAME VIEW ==================== */}
        {view === 'game' && currentCard && (
          <section className="v2-game">
            <div className="v2-game-bar">
              <button
                type="button"
                className="v2-back"
                onClick={() => setView('setup')}
                aria-label="Настройки"
              >
                ←
              </button>
              <div className="v2-game-meta">
                <span>
                  {cardIndex + 1} / {deck.length}
                </span>
                <span className="v2-score-chip">✦ {score}</span>
              </div>
              <button
                type="button"
                className="v2-btn v2-btn-danger"
                onClick={() => finishEvening(true)}
              >
                Стоп
              </button>
            </div>

            <div className="v2-progress-track">
              <div
                className="v2-progress-fill"
                style={{ width: `${((cardIndex + 1) / deck.length) * 100}%` }}
              />
            </div>

            <div className="v2-turn-row">
              <div className="v2-turn-pill">
                <span className="v2-turn-dot" />
                <span>Ход: {activePlayerName}</span>
                {currentCard.who === 'both' && (
                  <span className="v2-turn-both">· вместе</span>
                )}
              </div>
            </div>

            {softNotice && <div className="v2-soft-toast">{softNotice}</div>}

            {/* 3D Interactive Card */}
            <div
              className="v2-scene"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              {dragX < -28 && (
                <div
                  className="v2-swipe-hint left"
                  style={{ opacity: Math.min(1, Math.abs(dragX) / 90) }}
                >
                  ↻ Другой фант
                </div>
              )}
              {dragX > 28 && (
                <div
                  className="v2-swipe-hint right"
                  style={{ opacity: Math.min(1, Math.abs(dragX) / 90) }}
                >
                  ✓ Выполнено +{activeHeatMeta.points}
                </div>
              )}

              <div
                className={`v2-play-card ${isDragging ? 'dragging' : ''}`}
                style={{
                  transform: `translateX(${dragX}px) rotate(${dragX * 0.04}deg) rotateY(${
                    isOpen ? 0 : 180
                  }deg)`,
                }}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('button')) return;
                  if (Math.abs(dragX) > 6) return;
                  setIsOpen((o) => !o);
                }}
              >
                {/* Front Face */}
                <div className="v2-card-face">
                  <div className="v2-card-top">
                    <span className="v2-level-chip">
                      {activeHeatMeta.emoji} {activeHeatMeta.name}
                    </span>
                    <span className="v2-cat-chip">
                      {CATEGORY_ICON[currentCard.category] || '✨'} {currentCard.category}
                    </span>
                  </div>

                  <div className="v2-card-body">
                    <p className="v2-card-text">
                      {personalizeText(currentCard.text, partnerPlayerName)}
                    </p>

                    {/* Built-in Interactive Timer */}
                    {currentCard.timerSec && (
                      <div
                        className={`v2-timer ${timerDone ? 'done' : ''}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="v2-ring">
                          <svg width="48" height="48" viewBox="0 0 48 48">
                            <circle className="v2-ring-bg" cx="24" cy="24" r="20" />
                            <circle
                              className="v2-ring-fg"
                              cx="24"
                              cy="24"
                              r="20"
                              strokeDasharray={125.66}
                              strokeDashoffset={
                                125.66 * (1 - timerLeft / currentCard.timerSec)
                              }
                            />
                          </svg>
                          <span className="v2-ring-num">{formatTime(timerLeft)}</span>
                        </div>
                        <div className="v2-timer-btns">
                          <button
                            type="button"
                            className="v2-timer-btn"
                            onClick={() => {
                              if (timerLeft <= 0) {
                                setTimerLeft(currentCard.timerSec || 60);
                                setTimerDone(false);
                                setTimerRunning(true);
                              } else {
                                setTimerRunning((r) => !r);
                              }
                            }}
                          >
                            {timerRunning
                              ? 'Пауза'
                              : timerDone
                                ? 'Ещё раз'
                                : timerLeft < currentCard.timerSec
                                  ? 'Продолжить'
                                  : 'Запустить таймер'}
                          </button>
                          {(timerRunning || timerLeft < currentCard.timerSec) && (
                            <button
                              type="button"
                              className="v2-timer-btn"
                              onClick={() => {
                                setTimerRunning(false);
                                setTimerDone(false);
                                setTimerLeft(currentCard.timerSec || 60);
                              }}
                              aria-label="Сбросить таймер"
                            >
                              ↺
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="v2-card-foot">
                    <span>
                      {currentCard.who === 'both' ? 'Выполняете вместе' : `Выполняет ${activePlayerName}`}
                    </span>
                    <span>+{activeHeatMeta.points} ✦</span>
                  </div>
                </div>

                {/* Back Face */}
                <div className="v2-card-face v2-card-face-back">
                  <div className="v2-back-frame" />
                  <div style={{ fontSize: 36 }}>{activeHeatMeta.emoji}</div>
                  <div className="v2-wordmark" style={{ fontSize: 30 }}>
                    Yes<em>Yes</em>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--v2-muted)' }}>
                    Нажми на карту, чтобы открыть задание
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="v2-actions">
              <button
                type="button"
                className="v2-btn v2-btn-ghost"
                style={{ height: 52, padding: '0 14px', fontSize: 14 }}
                onClick={handleSkipReplace}
                disabled={skipsLeft === 0}
              >
                ↻ Другой ({skipsLeft})
              </button>

              <button
                type="button"
                className={`v2-like-btn ${favIds.includes(currentCard.id) ? 'on' : ''}`}
                onClick={() => toggleFav(currentCard.id)}
                aria-label="В избранное"
              >
                {favIds.includes(currentCard.id) ? '♥' : '♡'}
              </button>

              <button
                type="button"
                className="v2-btn v2-btn-primary"
                style={{ padding: '0 16px' }}
                onClick={handleComplete}
              >
                ✓ Выполнено
              </button>
            </div>
          </section>
        )}

        {/* ==================== FINALE VIEW ==================== */}
        {view === 'finale' && (
          <section className="v2-finale">
            <div className="v2-finale-icon">{stoppedEarly ? '🌙' : '✨'}</div>
            <div>
              <h1 className="v2-h2" style={{ marginBottom: 8 }}>
                {stoppedEarly ? 'Игра на паузе' : 'Красивый вечер'}
              </h1>
              <p className="v2-lead" style={{ margin: '0 auto' }}>
                {stoppedEarly
                  ? 'Вы остановились тогда, когда захотели — это главное правило. Продолжите позже или просто побудьте вдвоём.'
                  : `${name1.trim() || 'Он'} и ${name2.trim() || 'Она'}, отличный ритм. Надеемся, вечер только начинается.`}
              </p>
            </div>

            <div className="v2-stats-grid">
              <div className="v2-stat-box">
                <span className="v2-stat-val">{completedCount}</span>
                <span className="v2-stat-lbl">Выполнено заданий</span>
              </div>
              <div className="v2-stat-box">
                <span className="v2-stat-val">✦ {score}</span>
                <span className="v2-stat-lbl">Очков близости</span>
              </div>
              <div className="v2-stat-box">
                <span className="v2-stat-val" style={{ fontSize: 24 }}>
                  {HEAT_MAP[peakHeat].emoji} {HEAT_MAP[peakHeat].name}
                </span>
                <span className="v2-stat-lbl">Пик накала</span>
              </div>
              <div className="v2-stat-box">
                <span className="v2-stat-val">{elapsedMin} мин</span>
                <span className="v2-stat-lbl">Время вместе · замен: {skipsUsed}</span>
              </div>
            </div>

            <div className="v2-panel" style={{ textAlign: 'left' }}>
              <div className="v2-panel-head" style={{ marginBottom: 6 }}>
                <span className="v2-panel-title">Вклад каждого</span>
                <span className="v2-panel-sub">
                  {name1.trim() || 'Игрок 1'}: {partnerCompleted[0]} · {name2.trim() || 'Игрок 2'}:{' '}
                  {partnerCompleted[1]}
                </span>
              </div>
              <div className="v2-progress-track">
                <div
                  className="v2-progress-fill"
                  style={{
                    width: `${
                      completedCount > 0 ? (partnerCompleted[0] / completedCount) * 100 : 50
                    }%`,
                  }}
                />
              </div>
            </div>

            {sessionFavCards.length > 0 && (
              <div className="v2-fav-list">
                <p className="v2-section-label" style={{ marginBottom: 4 }}>
                  Понравились за этот вечер ({sessionFavCards.length})
                </p>
                {sessionFavCards.map((c) => (
                  <div key={c.id} className="v2-fav-item">
                    <div className="v2-fav-item-top">
                      <span>
                        {HEAT_MAP[c.level].emoji} {HEAT_MAP[c.level].name} · {c.category}
                      </span>
                      <span style={{ color: '#ff6b94' }}>♥</span>
                    </div>
                    <p>{personalizeText(c.text, 'партнёра')}</p>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="v2-btn v2-btn-primary"
                onClick={() => startEvening()}
              >
                Сыграть ещё вечер
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  className="v2-btn v2-btn-ghost"
                  onClick={() => setView('setup')}
                >
                  Настройки
                </button>
                <button
                  type="button"
                  className="v2-btn v2-btn-ghost"
                  onClick={() => setView('home')}
                >
                  На главную
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="v2-footer">
        YesYes v2 · 18+ · Все ответы и избранное хранятся только на вашем телефоне
      </footer>

      {/* ==================== FAVORITES MODAL ==================== */}
      {showFavModal && (
        <div
          className="v2-modal-backdrop"
          onClick={() => setShowFavModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="v2-modal" onClick={(e) => e.stopPropagation()}>
            <div className="v2-modal-head">
              <h3>Избранные фанты ({savedFavCards.length})</h3>
              <button
                type="button"
                className="v2-back"
                onClick={() => setShowFavModal(false)}
                aria-label="Закрыть"
              >
                ✕
              </button>
            </div>

            {savedFavCards.length === 0 ? (
              <p style={{ color: 'var(--v2-muted)', margin: '12px 0 6px', fontSize: 14 }}>
                Пока пусто. Нажимайте на сердце ♥ во время игры, чтобы сохранять любимые задания
                для следующих вечеров.
              </p>
            ) : (
              <>
                <div className="v2-fav-list" style={{ marginBottom: 16 }}>
                  {savedFavCards.map((c) => (
                    <div key={c.id} className="v2-fav-item">
                      <div className="v2-fav-item-top">
                        <span>
                          {HEAT_MAP[c.level].emoji} {HEAT_MAP[c.level].name} · {c.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleFav(c.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ff6b94',
                            cursor: 'pointer',
                            fontSize: 15,
                          }}
                          aria-label="Убрать из избранного"
                        >
                          ♥
                        </button>
                      </div>
                      <p>{personalizeText(c.text, 'партнёра')}</p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="v2-btn v2-btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    setShowFavModal(false);
                    startEvening(savedFavCards);
                  }}
                >
                  Сыграть из избранного ({savedFavCards.length}) →
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
