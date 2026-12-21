'use client';

import React, { useMemo, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import { cardsByLevel, gameHref, type DeckCard, type LevelId } from '../../../lib/variant-cards';

const LEVELS: { id: LevelId; ru: string; en: string }[] = [
  { id: 'nezhno', ru: 'Нежно', en: 'Tender' },
  { id: 'teplo', ru: 'Тепло', en: 'Warm' },
  { id: 'goryacho', ru: 'Горячо', en: 'Hot' },
  { id: 'smelo', ru: 'Смело', en: 'Bold' },
];

const SLICE_COLORS = [
  '#be185d',
  '#4c1d95',
  '#9d174d',
  '#3730a3',
  '#881337',
  '#581c87',
  '#9f1239',
  '#312e81',
];

interface WheelSlot {
  id: string;
  labelRu: string;
  labelEn: string;
  textRu: string;
  textEn: string;
  isSecret: boolean;
  timerSec: number | null;
}

export default function DesireRoulettePage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';

  const [level, setLevel] = useState<LevelId>('teplo');
  const [secretCards, setSecretCards] = useState<{ text: string; slotIndex: number }[]>([]);
  const [secretDraft, setSecretDraft] = useState('');
  const [showSecretForm, setShowSecretForm] = useState(false);

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [selected, setSelected] = useState<WheelSlot | null>(null);

  const slots: WheelSlot[] = useMemo(() => {
    const raw: DeckCard[] = cardsByLevel(level).slice(0, 8);
    const base: WheelSlot[] = raw.map((c, i) => ({
      id: c.id,
      labelRu: `#${i + 1} · ${c.category}`,
      labelEn: `#${i + 1} · Card`,
      textRu: c.text_ru,
      textEn: c.text_en,
      isSecret: false,
      timerSec: c.timer_sec,
    }));
    // Mask secret cards seamlessly as normal slices until landed on!
    secretCards.forEach((sc, idx) => {
      const target = sc.slotIndex % base.length;
      base[target] = {
        id: `secret-${idx}`,
        labelRu: base[target].labelRu,
        labelEn: base[target].labelEn,
        textRu: sc.text,
        textEn: sc.text,
        isSecret: true,
        timerSec: null,
      };
    });
    return base;
  }, [level, secretCards]);

  const spinWheel = () => {
    if (spinning || slots.length === 0) return;
    setSpinning(true);
    const winIdx = Math.floor(Math.random() * slots.length);
    const sliceDeg = 360 / slots.length;
    // Pointer is at top (0 deg / 270 deg in SVG); center of slice winIdx is winIdx * sliceDeg + sliceDeg/2
    const targetMod = (360 - (winIdx * sliceDeg + sliceDeg / 2)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = ((targetMod - currentMod) + 360) % 360;
    const extraSpins = (4 + Math.floor(Math.random() * 2)) * 360;
    const nextRot = rotation + extraSpins + delta;

    setRotation(nextRot);
    window.setTimeout(() => {
      setSpinning(false);
      setSelected(slots[winIdx]);
    }, 3650);
  };

  const addSecret = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = secretDraft.trim();
    if (!trimmed) return;
    const randomSlot = Math.floor(Math.random() * 8);
    setSecretCards((prev) => [...prev, { text: trimmed, slotIndex: randomSlot }]);
    setSecretDraft('');
    setShowSecretForm(false);
  };

  const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const describeSlice = (cx: number, cy: number, r: number, startDeg: number, endDeg: number) => {
    const start = polarToCartesian(cx, cy, r, endDeg);
    const end = polarToCartesian(cx, cy, r, startDeg);
    const largeArc = endDeg - startDeg <= 180 ? '0' : '1';
    return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
  };

  return (
    <div className="m-page">
      <VariantTopBar geo={geo} theme="noir" current="roulette" />

      <main className="m-container">
        <section className="m-hero">
          <span className="m-eyebrow">
            {isRu ? 'Режим 02 · Интерактивная рулетка' : 'Mode 02 · Interactive Wheel'}
          </span>
          <h1>{isRu ? 'Колесо желаний' : 'Desire Roulette'}</h1>
          <p>
            {isRu
              ? '8 реальных карточек из колоды YesYes + можно тайно подмешать своё желание. Секретный сектор выглядит как обычный — никто не знает, кто его написал!'
              : '8 real cards from the YesYes deck — plus either partner can secretly slip in a custom wish masked as a normal slice.'}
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
                setSelected(null);
              }}
            >
              {isRu ? lv.ru : lv.en}
            </button>
          ))}
        </div>

        <section className="m-card" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <button
              type="button"
              className="m-btn m-btn-ghost"
              style={{ padding: '9px 16px', fontSize: 13 }}
              onClick={() => setShowSecretForm((v) => !v)}
            >
              🤫 {isRu ? 'Добавить свою тайную карточку' : 'Add Secret Card'}
            </button>
            {secretCards.length > 0 && (
              <span className="secret-badge">
                🔒{' '}
                {isRu
                  ? `В колесе спрятано тайн: ${secretCards.length}`
                  : `Hidden wishes inside: ${secretCards.length}`}
              </span>
            )}
          </div>

          {showSecretForm && (
            <form
              onSubmit={addSecret}
              style={{
                background: 'rgba(167, 139, 250, 0.1)',
                border: '1px solid rgba(167, 139, 250, 0.35)',
                borderRadius: 16,
                padding: 16,
                marginBottom: 18,
                textAlign: 'left',
              }}
            >
              <label className="m-label" htmlFor="secret-wish">
                {isRu
                  ? 'Напиши своё желание (оно замаскируется под обычный сектор колеса):'
                  : 'Write your secret wish (it blends in as a regular slice on the wheel):'}
              </label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  id="secret-wish"
                  type="text"
                  className="m-input"
                  style={{ flex: '1 1 220px' }}
                  value={secretDraft}
                  onChange={(e) => setSecretDraft(e.target.value)}
                  placeholder={
                    isRu
                      ? 'Например: медленный массаж плеч под любимый трек...'
                      : 'e.g. Slow shoulder massage to our favorite song...'
                  }
                  maxLength={140}
                />
                <button type="submit" className="m-btn m-btn-primary" style={{ padding: '10px 18px' }}>
                  {isRu ? 'Спрятать в колесе' : 'Hide in Wheel'}
                </button>
              </div>
            </form>
          )}

          <div className="wheel-wrap">
            <div className="wheel-pointer" aria-hidden="true" />
            <svg
              viewBox="0 0 320 320"
              className="wheel-svg"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? 'transform 3.6s cubic-bezier(0.14, 0.86, 0.16, 1)' : 'none',
              }}
            >
              <circle cx="160" cy="160" r="156" fill="#181024" stroke="rgba(255,255,255,0.2)" strokeWidth="4" />
              {slots.map((slot, i) => {
                const sliceDeg = 360 / slots.length;
                const start = i * sliceDeg;
                const end = start + sliceDeg;
                const mid = start + sliceDeg / 2;
                const textPos = polarToCartesian(160, 160, 102, mid);
                return (
                  <g key={slot.id + '-' + i}>
                    <path
                      d={describeSlice(160, 160, 152, start, end)}
                      fill={SLICE_COLORS[i % SLICE_COLORS.length]}
                      stroke="rgba(255,255,255,0.18)"
                      strokeWidth="1.5"
                    />
                    <text
                      x={textPos.x}
                      y={textPos.y}
                      fill="#ffffff"
                      fontSize="11"
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${mid - 90}, ${textPos.x}, ${textPos.y})`}
                    >
                      {isRu ? slot.labelRu.slice(0, 13) : slot.labelEn.slice(0, 13)}
                    </text>
                  </g>
                );
              })}
            </svg>
            <button
              type="button"
              className="wheel-center-btn"
              onClick={spinWheel}
              disabled={spinning}
            >
              {spinning ? '...' : isRu ? 'КРУТИТЬ' : 'SPIN'}
            </button>
          </div>

          <button
            type="button"
            className="m-btn m-btn-primary m-btn-full"
            onClick={spinWheel}
            disabled={spinning}
          >
            🎡{' '}
            {spinning
              ? isRu
                ? 'Колесо вращается...'
                : 'Spinning...'
              : isRu
              ? 'Крутить колесо желаний'
              : 'Spin Desire Roulette'}
          </button>

          {selected && (
            <div className="dice-result-box" style={{ textAlign: 'left', marginTop: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#f9a8d4', textTransform: 'uppercase' }}>
                  {selected.isSecret
                    ? isRu
                      ? '🤫 Выпала тайная карточка!'
                      : '🤫 Secret Wish Landed!'
                    : isRu
                    ? `Карточка · ${selected.labelRu}`
                    : `Card · ${selected.labelEn}`}
                </span>
                {selected.timerSec && (
                  <span style={{ fontSize: 12, color: '#fde68a', fontWeight: 700 }}>
                    ⏱ {selected.timerSec}s
                  </span>
                )}
              </div>
              <p className="dice-result-text" style={{ marginBottom: 4 }}>
                {isRu ? selected.textRu : selected.textEn}
              </p>
              {selected.isSecret && (
                <p style={{ margin: '8px 0 0', fontSize: 12, color: '#c4b5fd' }}>
                  {isRu
                    ? 'Кто-то из вас тайно добавил это желание в колесо. Признаваться необязательно 😉'
                    : 'One of you secretly added this wish to the wheel. No need to confess 😉'}
                </p>
              )}
            </div>
          )}
        </section>

        <section className="m-card" style={{ textAlign: 'center' }}>
          <a href={gameHref(geo.lang)} className="m-btn m-btn-ghost">
            {isRu ? 'Перейти к полной колоде YesYes (340 карт) →' : 'Open Full 340-Card YesYes Deck →'}
          </a>
        </section>
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
