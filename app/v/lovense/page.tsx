'use client';

import React, { useEffect, useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import { cardsByLevel, type DeckCard, type LevelId } from '../../../lib/variant-cards';

type ConnTab = 'qr' | 'ble' | 'sim';
type PatternId = 'pulse' | 'wave' | 'fireworks' | 'heartbeat';

const PATTERNS: { id: PatternId; ru: string; en: string; descRu: string; descEn: string }[] = [
  { id: 'pulse', ru: 'Pulse · Пульс', en: 'Pulse', descRu: 'Ровные мягкие импульсы', descEn: 'Steady rhythmic pulses' },
  { id: 'wave', ru: 'Wave · Волна', en: 'Wave', descRu: 'Плавный нарастающий прилив', descEn: 'Smooth rolling crescendo' },
  { id: 'fireworks', ru: 'Fireworks · Искры', en: 'Fireworks', descRu: 'Серия коротких всплесков', descEn: 'Playful sparkling bursts' },
  { id: 'heartbeat', ru: 'Heartbeat · Сердце', en: 'Heartbeat', descRu: 'Двойной удар в ритме пульса', descEn: 'Double-tap heartbeat rhythm' },
];

export default function LovenseSyncPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';
  const isRub = geo.currency === 'RUB';

  const [connTab, setConnTab] = useState<ConnTab>('sim');
  const [bleStatus, setBleStatus] = useState<string>('');
  const [intensity, setIntensity] = useState<number>(8);
  const [pattern, setPattern] = useState<PatternId>('wave');
  const [active, setActive] = useState<boolean>(true);
  const [stoppedBanner, setStoppedBanner] = useState<boolean>(false);
  const [tick, setTick] = useState<number>(0);

  // Card Sync
  const [syncedCard, setSyncedCard] = useState<DeckCard | null>(null);
  const [cardLevel, setCardLevel] = useState<LevelId>('teplo');

  // Generate Lovense Remote Standard API demo QR SVG
  const qrSvg = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData('https://yesyesgame.app/lovense/pair?token=DEMO-YY-2026&mode=standard-api');
    qr.make();
    return qr.createSvgTag(4, 2);
  }, []);

  // Animate 16-bar waveform
  useEffect(() => {
    if (!active || intensity === 0) return;
    const id = window.setInterval(() => setTick((t) => (t + 1) % 1000), 140);
    return () => window.clearInterval(id);
  }, [active, intensity]);

  const bars = useMemo(() => {
    const count = 16;
    if (!active || intensity === 0) return Array(count).fill(5);
    const scale = intensity / 20;
    return Array.from({ length: count }, (_, i) => {
      const phase = (tick + i) * 0.55;
      let v = 0.2;
      if (pattern === 'pulse') {
        v = (tick + i) % 4 < 2 ? 0.9 : 0.22;
      } else if (pattern === 'wave') {
        v = 0.5 + 0.45 * Math.sin(phase);
      } else if (pattern === 'fireworks') {
        v = ((tick * 3 + i * 7) % 11) > 7 ? 0.98 : 0.18;
      } else {
        // heartbeat double peak
        const m = (tick + i) % 8;
        v = m === 1 || m === 3 ? 0.95 : 0.16;
      }
      return Math.max(6, Math.round(v * scale * 72));
    });
  }, [active, intensity, pattern, tick]);

  const handleStop = () => {
    setActive(false);
    setIntensity(0);
    setStoppedBanner(true);
  };

  const handleWebBluetooth = async () => {
    if (typeof navigator === 'undefined' || !('bluetooth' in navigator)) {
      setBleStatus(
        isRu
          ? 'Web Bluetooth не поддерживается в этом браузере (на iOS Safari работает вкладка «Lovense Remote QR»). Включён режим симулятора.'
          : 'Web Bluetooth is unavailable in this browser (use Lovense Remote QR on iOS Safari). Switched to Simulator.'
      );
      setConnTab('sim');
      return;
    }
    try {
      setBleStatus(isRu ? 'Ищем BLE-устройства рядом...' : 'Scanning nearby BLE devices...');
      // @ts-expect-error Web Bluetooth experimental API
      const device = await navigator.bluetooth.requestDevice({ acceptAllDevices: true });
      setBleStatus(
        isRu
          ? `Выбрано устройство: ${device.name || 'Smart Toy'} (демо-протокол готов)`
          : `Selected device: ${device.name || 'Smart Toy'} (demo bridge ready)`
      );
      setActive(true);
      setStoppedBanner(false);
    } catch {
      setBleStatus(
        isRu
          ? 'Поиск отменён или нет устройства рядом — можно тестировать в Симуляторе прямо сейчас.'
          : 'Scan cancelled or no toy nearby — you can test live in Simulator mode right now.'
      );
    }
  };

  const drawSyncedCard = (lv: LevelId) => {
    setCardLevel(lv);
    const list = cardsByLevel(lv);
    const pick = list[Math.floor(Math.random() * Math.min(list.length, 15))];
    if (!pick) return;
    setSyncedCard(pick);
    setStoppedBanner(false);
    setActive(true);
    if (lv === 'nezhno') {
      setPattern('heartbeat');
      setIntensity(5);
    } else if (lv === 'teplo') {
      setPattern('wave');
      setIntensity(10);
    } else if (lv === 'goryacho') {
      setPattern('pulse');
      setIntensity(15);
    } else {
      setPattern('fireworks');
      setIntensity(18);
    }
  };

  return (
    <div className="m-page is-lovense">
      <VariantTopBar geo={geo} theme="noir" current="lovense" />

      <main className="m-container">
        <section className="m-hero">
          <span className="m-eyebrow">
            {isRu ? 'Режим 05 · Smart Toy & Affiliate Lab' : 'Mode 05 · Smart Toy Sandbox'}
          </span>
          <h1>{isRu ? 'Lovense Sync · Интерактивный прототип' : 'Lovense Sync & Smart Toy Prototype'}</h1>
          <p>
            {isRu
              ? 'Живая песочница интеграции Lovense / Buttplug.io прямо в веб-игре: без App Store, с привязкой к карточкам YesYes и мгновенным стоп-словом.'
              : 'Interactive Lovense / Buttplug.io web sandbox: works on mobile web without App Store review, syncs with YesYes cards, and includes an instant STOP kill switch.'}
          </p>
        </section>

        {/* Connection Flow Tabs */}
        <section className="m-card">
          <div className="lov-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={connTab === 'qr'}
              className={`lov-tab ${connTab === 'qr' ? 'is-on' : ''}`}
              onClick={() => setConnTab('qr')}
            >
              📱 {isRu ? '1. Lovense Remote QR' : '1. Lovense Remote QR'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={connTab === 'ble'}
              className={`lov-tab ${connTab === 'ble' ? 'is-on' : ''}`}
              onClick={() => setConnTab('ble')}
            >
              🔵 {isRu ? '2. Web Bluetooth' : '2. Web Bluetooth'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={connTab === 'sim'}
              className={`lov-tab ${connTab === 'sim' ? 'is-on' : ''}`}
              onClick={() => setConnTab('sim')}
            >
              🎛️ {isRu ? '3. Симулятор (LIVE)' : '3. Simulator (LIVE)'}
            </button>
          </div>

          {connTab === 'qr' && (
            <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
              <div
                style={{
                  background: '#ffffff',
                  padding: 10,
                  borderRadius: 14,
                  width: 132,
                  height: 132,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
              <div style={{ flex: '1 1 240px' }}>
                <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>
                  {isRu ? 'Lovense Standard API (iOS + Android Web)' : 'Lovense Standard API (iOS + Android Web)'}
                </h3>
                <p style={{ margin: '0 0 8px', fontSize: 13, color: '#cbc0d9', lineHeight: 1.5 }}>
                  {isRu
                    ? 'Игрок сканирует QR внутри официального приложения Lovense Remote → сервер YesYes получает временный utoken → веб-игра управляет вибрацией через HTTPS без публикации в App Store / Google Play.'
                    : 'Partner scans this QR inside the official Lovense Remote app → YesYes receives a session token → web cards trigger patterns over HTTPS with zero App Store approval needed.'}
                </p>
                <span style={{ fontSize: 12, color: '#6ee7b7', fontWeight: 700 }}>
                  ✓ {isRu ? 'Рекомендуемый путь для продакшена' : 'Recommended production flow'}
                </span>
              </div>
            </div>
          )}

          {connTab === 'ble' && (
            <div>
              <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>
                {isRu ? 'Прямое подключение через Web Bluetooth (Chrome / Android / Desktop)' : 'Direct Web Bluetooth (Chrome / Android / Desktop)'}
              </h3>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: '#cbc0d9', lineHeight: 1.5 }}>
                {isRu
                  ? 'Работает напрямую из браузера через navigator.bluetooth / Buttplug.io без облака и сторонних приложений. На iOS Safari автоматически предлагает Lovense Remote QR.'
                  : 'Connects directly from browser via navigator.bluetooth / Buttplug.io with zero cloud relay. Falls back gracefully to Remote QR or Simulator on iOS Safari.'}
              </p>
              <button type="button" className="m-btn m-btn-primary" onClick={handleWebBluetooth}>
                🔵 {isRu ? 'Найти устройство по Bluetooth' : 'Scan Bluetooth Toy'}
              </button>
              {bleStatus && (
                <p style={{ margin: '10px 0 0', fontSize: 13, color: '#fde68a' }}>{bleStatus}</p>
              )}
            </div>
          )}

          {connTab === 'sim' && (
            <div style={{ fontSize: 13, color: '#cfc4dd', lineHeight: 1.5 }}>
              <strong style={{ color: '#6ee7b7' }}>● {isRu ? 'Симулятор активен:' : 'Simulator live:'}</strong>{' '}
              {isRu
                ? 'работает мгновенно на любом телефоне без игрушки — крути ползунок, выбирай паттерны и нажимай «Привязать к карточке», чтобы увидеть живую волну сигнала.'
                : 'works immediately on any phone with no hardware — adjust intensity, test patterns, and trigger Card Sync to see the live signal waveform.'}
            </div>
          )}
        </section>

        {/* Live Toy Control Console */}
        <section className="m-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 26, margin: 0 }}>
              {isRu ? 'Пульт управления сигналом' : 'Live Signal Console'}
            </h2>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: 999,
                background: active && intensity > 0 ? 'rgba(52, 211, 153, 0.16)' : 'rgba(239, 68, 68, 0.16)',
                color: active && intensity > 0 ? '#6ee7b7' : '#fca5a5',
              }}
            >
              {active && intensity > 0
                ? `LIVE · ${intensity}/20`
                : isRu
                ? 'ОСТАНОВЛЕНО'
                : 'STOPPED'}
            </span>
          </div>

          <div className="lov-wave-box" aria-label="Waveform visualizer">
            <div className="lov-bars">
              {bars.map((h, idx) => (
                <div key={idx} className="lov-bar" style={{ height: `${h}px` }} />
              ))}
            </div>
          </div>

          <label className="m-label" htmlFor="lov-intensity">
            {isRu ? `Интенсивность: ${intensity} / 20` : `Intensity: ${intensity} / 20`}
          </label>
          <input
            id="lov-intensity"
            type="range"
            min={0}
            max={20}
            value={intensity}
            onChange={(e) => {
              const val = Number(e.target.value);
              setIntensity(val);
              if (val > 0) {
                setActive(true);
                setStoppedBanner(false);
              }
            }}
            className="lov-slider"
            style={{ marginBottom: 16 }}
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, marginBottom: 18 }}>
            {PATTERNS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`val-act-btn ${pattern === p.id && active ? 'is-on' : ''}`}
                onClick={() => {
                  setPattern(p.id);
                  setActive(true);
                  setStoppedBanner(false);
                  if (intensity === 0) setIntensity(8);
                }}
              >
                <div className="val-act-title">{isRu ? p.ru : p.en}</div>
                <div style={{ fontSize: 11, color: '#b9aec9', marginTop: 2 }}>
                  {isRu ? p.descRu : p.descEn}
                </div>
              </button>
            ))}
          </div>

          {/* Card Sync */}
          <div
            style={{
              background: 'rgba(255,255,255,0.035)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 16,
              padding: 16,
              marginBottom: 18,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: '#f9a8d4', marginBottom: 8, textTransform: 'uppercase' }}>
              🔗 {isRu ? 'Привязать к карточке YesYes (Card Sync)' : 'Card Sync (Auto-Trigger from YesYes Deck)'}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: syncedCard ? 12 : 0 }}>
              {(
                [
                  ['nezhno', isRu ? 'Нежно (5/20)' : 'Tender (5/20)'],
                  ['teplo', isRu ? 'Тепло (10/20)' : 'Warm (10/20)'],
                  ['goryacho', isRu ? 'Горячо (15/20)' : 'Hot (15/20)'],
                  ['smelo', isRu ? 'Смело (18/20)' : 'Bold (18/20)'],
                ] as const
              ).map(([lv, label]) => (
                <button
                  key={lv}
                  type="button"
                  className={`m-pill ${syncedCard && cardLevel === lv ? 'is-on' : ''}`}
                  style={{ padding: '7px 12px', fontSize: 12 }}
                  onClick={() => drawSyncedCard(lv)}
                >
                  🃏 {label}
                </button>
              ))}
            </div>

            {syncedCard && (
              <p style={{ margin: 0, fontSize: 15, color: '#ffffff', lineHeight: 1.45 }}>
                «{isRu ? syncedCard.text_ru : syncedCard.text_en}»
              </p>
            )}
          </div>

          {/* Instant Kill Switch */}
          <button type="button" className="lov-stop-btn" onClick={handleStop}>
            🛑 {isRu ? 'STOP · СТОП-СЛОВО (МГНОВЕННОЕ ОТКЛЮЧЕНИЕ)' : 'STOP · INSTANT SAFE KILL SWITCH'}
          </button>
          {stoppedBanner && (
            <p style={{ textAlign: 'center', fontSize: 13, color: '#fca5a5', margin: '10px 0 0' }}>
              {isRu
                ? 'Сигнал немедленно обнулён (0/20). Безопасность и комфорт — прежде всего.'
                : 'Signal immediately reset to 0/20. Comfort and consent always come first.'}
            </p>
          )}
        </section>

        {/* Affiliate & Monetization Preview */}
        <section className="lov-aff-card">
          <span className="m-eyebrow" style={{ marginBottom: 8 }}>
            {isRu ? 'Монетизация без своего склада · Affiliate 20–30%' : 'Zero-Inventory Revenue · 20–30% Affiliate'}
          </span>
          <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 25, margin: '4px 0 8px' }}>
            {isRu
              ? 'Как Lovense приносит деньги с первого месяца'
              : 'How Smart-Toy Cards Monetize From Day One'}
          </h3>
          <p style={{ margin: '0 0 12px', fontSize: 14, color: '#d7cce6', lineHeight: 1.55 }}>
            {isRu
              ? 'Даже бесплатный режим «Смарт-игрушка» окупается за счёт партнёрской программы (Lovense Affiliate / партнёрские бутики): с каждого заказа игрушки по ссылке из карточки YesYes получает 20–30% комиссии — в среднем ' +
                (isRub ? '2 500–4 000 ₽' : '€25–€45') +
                ' с одной продажи.'
              : 'Even as a free mode, smart-toy cards monetize via Lovense Affiliate & boutique partners: 20–30% commission per order (~' +
                (isRub ? '2,500–4,000 ₽' : '€25–€45') +
                ' per couple) with zero inventory or shipping.'}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <span className="secret-badge">{isRu ? 'Средний чек: $100–$150' : 'Avg order: $100–$150'}</span>
            <span className="secret-badge">{isRu ? 'Комиссия: 20–30%' : 'Commission: 20–30%'}</span>
            <span className="secret-badge">{isRu ? 'Доступно для РФ и EU' : 'Works for RU & EU'}</span>
          </div>
        </section>
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
