'use client';

import React, { useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import { cardsByLevel } from '../../../lib/variant-cards';

interface ThemePreset {
  id: string;
  labelRu: string;
  labelEn: string;
  accent: string;
  bg: string;
  border: string;
}

const THEMES: ThemePreset[] = [
  { id: 'emerald', labelRu: 'Изумруд', labelEn: 'Emerald', accent: '#10b981', bg: '#081f18', border: 'rgba(16,185,129,0.45)' },
  { id: 'burgundy', labelRu: 'Бордо', labelEn: 'Burgundy', accent: '#e11d48', bg: '#260914', border: 'rgba(225,29,72,0.45)' },
  { id: 'terracotta', labelRu: 'Терракота', labelEn: 'Terracotta', accent: '#ea580c', bg: '#261209', border: 'rgba(234,88,12,0.45)' },
  { id: 'midnight', labelRu: 'Полночь', labelEn: 'Midnight', accent: '#6366f1', bg: '#10132b', border: 'rgba(99,102,241,0.45)' },
];

export default function B2BHotelPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';
  const isRub = geo.currency === 'RUB';

  const [hotelName, setHotelName] = useState('Глэмпинг «Лес и Тишина»');
  const [hotelNameEn, setHotelNameEn] = useState('Boutique Hotel Aurora');
  const [themeId, setThemeId] = useState('emerald');
  const [promoCode, setPromoCode] = useState('FOREST2027');
  const [cardIdx, setCardIdx] = useState(0);

  const [rooms, setRooms] = useState(24);
  const [occupancy, setOccupancy] = useState(72);

  const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
  const activeName = isRu ? hotelName.trim() || 'Ваш отель' : hotelNameEn.trim() || 'Your Hotel';
  const cleanPromo = promoCode.trim().toUpperCase() || 'WELCOME';

  const hotelCards = useMemo(() => cardsByLevel('nezhno').slice(0, 6), []);
  const currentCard = hotelCards[cardIdx % hotelCards.length];

  const qrDataUrl = useMemo(() => {
    const slug = encodeURIComponent(activeName.slice(0, 32));
    const url = 'https://yesyesgame.app/?hotel=' + slug + '&promo=' + encodeURIComponent(cleanPromo);
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    return qr.createDataURL(6, 2);
  }, [activeName, cleanPromo]);

  const roi = useMemo(() => {
    const occupiedNights = Math.round(rooms * 30 * (occupancy / 100));
    const guestPlays = Math.round(occupiedNights * 0.28);
    const paidUnlocks = Math.round(guestPlays * 0.16);
    const revShareRub = Math.round(paidUnlocks * 390 * 0.3);
    const revShareEur = Math.round(paidUnlocks * 4.99 * 0.3);
    return { occupiedNights, guestPlays, paidUnlocks, revShareRub, revShareEur };
  }, [rooms, occupancy]);

  const styleVars = {
    '--hotel-accent': theme.accent,
    '--hotel-bg': theme.bg,
    '--hotel-border': theme.border,
  } as React.CSSProperties;

  return (
    <div className="m-page is-b2b" style={styleVars}>
      <VariantTopBar geo={geo} theme="noir" current="b2b-hotel" />

      <main className="m-container">
        <section className="m-hero w2-no-print">
          <span className="m-eyebrow">
            {isRu ? 'B2B White-Label · Отели и глэмпинги' : 'B2B White-Label · Hotels & Glampings'}
          </span>
          <h1>
            {isRu
              ? 'Живое демо YesYes для номера вашего отеля'
              : 'Live White-Label Demo for Boutique Hotels'}
          </h1>
          <p>
            {isRu
              ? 'Впишите название отеля, выберите цвет бренда — и сразу посмотрите, как гость увидит игру и прикроватную QR-табличку. Готовую ссылку можно отправлять владельцам глэмпингов.'
              : 'Type any hotel name and brand color below to preview the branded guest experience, printable nightstand QR tent, and 30% passive RevShare.'}
          </p>
        </section>

        <section className="m-card w2-no-print">
          <div className="w2-customizer-grid">
            <div>
              <label className="m-label" htmlFor="b2b-name">
                {isRu ? 'Название отеля / глэмпинга' : 'Hotel / Glamping Name'}
              </label>
              <input
                id="b2b-name"
                className="m-input"
                value={isRu ? hotelName : hotelNameEn}
                onChange={(e) => (isRu ? setHotelName(e.target.value) : setHotelNameEn(e.target.value))}
              />
            </div>

            <div>
              <label className="m-label" htmlFor="b2b-promo">
                {isRu ? 'Промокод номера' : 'Room Promo Code'}
              </label>
              <input
                id="b2b-promo"
                className="m-input"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
              />
            </div>

            <div>
              <span className="m-label">{isRu ? 'Фирменный цвет' : 'Brand Accent'}</span>
              <div className="w2-swatches">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={'w2-swatch' + (themeId === t.id ? ' is-on' : '')}
                    onClick={() => setThemeId(t.id)}
                  >
                    <span className="w2-swatch-dot" style={{ background: t.accent }} />
                    {isRu ? t.labelRu : t.labelEn}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="m-card">
          <div className="w2-two-col">
            <div className="w2-hotel-preview w2-no-print">
              <span className="w2-hotel-badge">
                ✦ {activeName} × YesYes
              </span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 30, margin: '0 0 8px' }}>
                {isRu
                  ? activeName + ' дарит вам особенный вечер с YesYes'
                  : activeName + ' gifts you a special evening with YesYes'}
              </h2>
              <p style={{ fontSize: 14, color: '#cbd5e1', margin: '0 0 14px', lineHeight: 1.5 }}>
                {isRu
                  ? 'Бесплатный комплимент от отеля: нежная романтическая колода для двоих. Без регистрации, работает прямо в браузере.'
                  : 'Complimentary in-room gift: a tender, romantic deck for two. Zero signup, opens straight in the browser.'}
              </p>

              {currentCard && (
                <div className="w2-hotel-card">
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: theme.accent, marginBottom: 8 }}>
                    {isRu ? 'Карточка отеля · ' + (cardIdx + 1) + '/' + hotelCards.length : 'In-Room Card · ' + (cardIdx + 1) + '/' + hotelCards.length}
                  </div>
                  <p style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 23, lineHeight: 1.25, margin: '0 0 12px', color: '#fff' }}>
                    {isRu ? currentCard.text_ru : currentCard.text_en}
                  </p>
                  <button
                    type="button"
                    className="m-btn m-btn-ghost"
                    style={{ padding: '9px 14px', fontSize: 13 }}
                    onClick={() => setCardIdx((i) => (i + 1) % hotelCards.length)}
                  >
                    {isRu ? 'Следующая карточка →' : 'Next hotel card →'}
                  </button>
                </div>
              )}

              <div style={{ fontSize: 12, color: '#94a3b8' }}>
                {isRu
                  ? 'Промокод ' + cleanPromo + ' уже применён · Все 4 уровня доступны гостю по желанию'
                  : 'Promo code ' + cleanPromo + ' pre-applied · Guests can unlock bonus packs anytime'}
              </div>
            </div>

            <div>
              <div className="w2-tent">
                <div className="w2-tent-kicker">{activeName}</div>
                <h4>{isRu ? 'Вечер для двоих в подарок' : 'A Complimentary Date Night'}</h4>
                <p>
                  {isRu
                    ? 'Наведите камеру телефона, чтобы открыть тайную игру для пар — только ваши совпадения, без неловкости.'
                    : 'Scan with your phone camera to unlock our private couples game — only mutual matches, zero awkwardness.'}
                </p>
                <div className="w2-tent-qr">
                  <img src={qrDataUrl} alt="Hotel YesYes QR Code" />
                </div>
                <div className="w2-tent-promo">
                  {isRu ? 'КОД: ' + cleanPromo : 'CODE: ' + cleanPromo}
                </div>
                <div style={{ fontSize: 11, color: '#78716c', marginTop: 10 }}>
                  yesyesgame.app · 18+ · Powered by YesYes
                </div>
              </div>

              <div className="w2-actions w2-no-print" style={{ justifyContent: 'center' }}>
                <button
                  type="button"
                  className="m-btn m-btn-ghost"
                  onClick={() => typeof window !== 'undefined' && window.print()}
                >
                  {isRu ? '🖨️ Распечатать QR-тейблтент' : '🖨️ Print Nightstand QR Tent'}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="m-card w2-no-print">
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 28, margin: '0 0 6px' }}>
            {isRu
              ? 'Калькулятор пассивного дохода отеля (30% RevShare)'
              : 'Hotel Passive Revenue Calculator (30% RevShare)'}
          </h2>
          <p style={{ fontSize: 13, color: '#a9a4b8', margin: '0 0 18px' }}>
            {isRu
              ? 'Вы ставите бесплатный QR-тейблтент в каждый номер → гости играют, повышают оценки на Яндекс.Картах / Booking → вы получаете 30% с каждого платного пака.'
              : 'Place a free QR tent in each room → guests leave warmer reviews → you earn 30% of every paid pack unlocked via your code.'}
          </p>

          <div className="w2-slider-row">
            <div className="w2-slider-head">
              <span>{isRu ? 'Количество номеров / домиков' : 'Number of rooms / cabins'}</span>
              <strong>{rooms}</strong>
            </div>
            <input
              type="range"
              min={5}
              max={120}
              value={rooms}
              onChange={(e) => setRooms(Number(e.target.value))}
              className="w2-range"
              aria-label="Number of rooms"
            />
          </div>

          <div className="w2-slider-row">
            <div className="w2-slider-head">
              <span>{isRu ? 'Средняя загрузка в месяц' : 'Average monthly occupancy'}</span>
              <strong>{occupancy}%</strong>
            </div>
            <input
              type="range"
              min={30}
              max={95}
              value={occupancy}
              onChange={(e) => setOccupancy(Number(e.target.value))}
              className="w2-range"
              aria-label="Monthly occupancy"
            />
          </div>

          <div className="w2-roi-grid">
            <div className="w2-roi-stat">
              <span>{isRu ? 'Занятых ночей / мес' : 'Occupied room-nights / mo'}</span>
              <strong>{roi.occupiedNights}</strong>
            </div>
            <div className="w2-roi-stat">
              <span>{isRu ? 'Игр гостей в месяц (28%)' : 'Guest plays / mo (28%)'}</span>
              <strong>{roi.guestPlays}</strong>
            </div>
            <div className="w2-roi-stat is-accent">
              <span>{isRu ? 'Доход отеля (30% RevShare / мес)' : 'Hotel 30% RevShare / mo'}</span>
              <strong>
                {isRub
                  ? roi.revShareRub.toLocaleString('ru-RU') + ' ₽'
                  : '€' + roi.revShareEur.toLocaleString('en-US')}
              </strong>
            </div>
          </div>
        </section>
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
