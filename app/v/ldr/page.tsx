'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import { gameHref } from '../../../lib/variant-cards';

type LdrVibe = 'video' | 'voice' | 'text';
type LdrHeat = 'nezhno' | 'teplo' | 'goryacho';

interface LdrCard {
  id: string;
  vibe: LdrVibe;
  heat: LdrHeat;
  timerSec: number;
  ru: string;
  en: string;
}

const LDR_CARDS: LdrCard[] = [
  // Video call
  {
    id: 'ldr-v1',
    vibe: 'video',
    heat: 'nezhno',
    timerSec: 60,
    ru: 'Поставьте телефоны напротив и ровно минуту просто смотрите друг другу в глаза в тишине — без комментариев и смеха.',
    en: 'Prop your phones up and hold silent eye contact for one full minute — no talking, just presence.',
  },
  {
    id: 'ldr-v2',
    vibe: 'video',
    heat: 'nezhno',
    timerSec: 90,
    ru: 'Покажи в камеру одну вещь в своей комнате, которая напоминает тебе о партнёре, и расскажи почему.',
    en: 'Show one object in your room on camera that reminds you of your partner, and share why.',
  },
  {
    id: 'ldr-v3',
    vibe: 'video',
    heat: 'teplo',
    timerSec: 90,
    ru: 'Приглуши свет в комнате, включи один общий трек и опиши вслух, как бы ты сейчас обнял(а) партнёра при встрече.',
    en: 'Dim the lights, play one shared song, and describe out loud how you would hold your partner right now.',
  },
  {
    id: 'ldr-v4',
    vibe: 'video',
    heat: 'teplo',
    timerSec: 60,
    ru: 'Сделай три медленных комплимента тому, что видишь на экране прямо сейчас: взгляд, улыбка, шея или голос.',
    en: 'Give three slow compliments about what you see on screen right now: their eyes, smile, neck, or voice.',
  },
  {
    id: 'ldr-v5',
    vibe: 'video',
    heat: 'goryacho',
    timerSec: 120,
    ru: 'Медленно смени одну деталь образа на камеру (расстегни пуговицу, распусти волосы или сними худи) и держи взгляд.',
    en: 'Slowly change one detail of your look on camera (unbutton a collar, let your hair down, or slip off a hoodie) while holding eye contact.',
  },
  {
    id: 'ldr-v6',
    vibe: 'video',
    heat: 'goryacho',
    timerSec: 90,
    ru: 'Режиссёр кадра: 90 секунд партнёр подсказывает тебе, какой ракурс и свет сделать самым притягательным.',
    en: 'Director’s cut: for 90 seconds, let your partner guide the camera angle and lighting for the most magnetic frame.',
  },
  // Voice notes
  {
    id: 'ldr-a1',
    vibe: 'voice',
    heat: 'nezhno',
    timerSec: 45,
    ru: 'Запиши голосовое шёпотом на 30 секунд: за что ты особенно скучаешь именно сегодня вечером.',
    en: 'Record a 30-second whispered voice note about what you miss most about your partner tonight.',
  },
  {
    id: 'ldr-a2',
    vibe: 'voice',
    heat: 'nezhno',
    timerSec: 60,
    ru: 'Расскажи голосом с закрытыми глазами одно воспоминание о вашей самой тёплой встрече — в деталях.',
    en: 'Close your eyes and record a voice note reliving one of your warmest memories together in vivid detail.',
  },
  {
    id: 'ldr-a3',
    vibe: 'voice',
    heat: 'teplo',
    timerSec: 60,
    ru: 'Голосовое «перед сном»: опиши тихим голосом, как пройдёт ваш первый час после того, как вы снова окажетесь в одной комнате.',
    en: 'Bedtime voice note: describe in a soft voice how your first hour together will unfold the next time you meet.',
  },
  {
    id: 'ldr-a4',
    vibe: 'voice',
    heat: 'teplo',
    timerSec: 45,
    ru: 'Назови голосом три прикосновения, которых тебе сейчас не хватает больше всего, и где именно.',
    en: 'Name three touches you crave most right now in a voice note, and exactly where you want them.',
  },
  {
    id: 'ldr-a5',
    vibe: 'voice',
    heat: 'goryacho',
    timerSec: 90,
    ru: 'Запиши короткий чувственный сценарий «Если бы я сейчас оказался(лась) за твоей дверью...» — тихо и без спешки.',
    en: 'Record a slow, sensual scenario starting with “If I knocked on your door right now...” — unhurried and low-voiced.',
  },
  {
    id: 'ldr-a6',
    vibe: 'voice',
    heat: 'goryacho',
    timerSec: 60,
    ru: 'Обменяйтесь голосовыми с одним смелым желанием, которое вы обязательно исполните в ближайшую встречу.',
    en: 'Trade voice notes sharing one bold desire you promise to make real on your very next reunion.',
  },
  // Text flirting
  {
    id: 'ldr-t1',
    vibe: 'text',
    heat: 'nezhno',
    timerSec: 60,
    ru: 'Напишите одновременно по одному слову, с которым у вас ассоциируется партнёр, и отправьте на счёт три.',
    en: 'Each type one word that captures your partner’s vibe tonight and hit send on the count of three.',
  },
  {
    id: 'ldr-t2',
    vibe: 'text',
    heat: 'nezhno',
    timerSec: 90,
    ru: 'Соберите в чате мини-план вашего следующего идеального выходного вместе — по одному пункту по очереди.',
    en: 'Build a mini itinerary for your next dream weekend together in chat — taking turns adding one line each.',
  },
  {
    id: 'ldr-t3',
    vibe: 'text',
    heat: 'teplo',
    timerSec: 60,
    ru: 'Отправь партнёру одно фото-намёк без лица (рука, ключица, свет лампы, бокал) с короткой подписью.',
    en: 'Send a tasteful silhouette or detail photo (a hand, collarbone, warm lamp, wine glass) with a one-line caption.',
  },
  {
    id: 'ldr-t4',
    vibe: 'text',
    heat: 'teplo',
    timerSec: 90,
    ru: 'Игра «Продолжи фразу»: один пишет начало романтического момента из 5 слов, второй продолжает в том же тоне.',
    en: 'Finish the sentence: one writes a 5-word opening to a romantic scene, the other continues in the same mood.',
  },
  {
    id: 'ldr-t5',
    vibe: 'text',
    heat: 'goryacho',
    timerSec: 90,
    ru: 'Опиши в трёх коротких сообщениях, что ты сделаешь с партнёром в первые 5 минут встречи — без лишних слов, только ощущения.',
    en: 'Describe in three short texts what you’ll do in the first 5 minutes of seeing each other again — pure atmosphere.',
  },
  {
    id: 'ldr-t6',
    vibe: 'text',
    heat: 'goryacho',
    timerSec: 60,
    ru: 'Выбери три эмодзи, которые описывают твоё настроение на сегодняшнюю ночь — партнёр должен угадать сценарий.',
    en: 'Send three emojis that sum up your mood for tonight — your partner has to guess the scenario.',
  },
];

export default function LongDistancePage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';

  const [vibe, setVibe] = useState<LdrVibe>('video');
  const [heat, setHeat] = useState<LdrHeat | 'all'>('all');
  const [cardIdx, setCardIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  const deck = useMemo(() => {
    return LDR_CARDS.filter((c) => c.vibe === vibe && (heat === 'all' || c.heat === heat));
  }, [vibe, heat]);

  const card = deck[cardIdx % deck.length] ?? LDR_CARDS[0];

  useEffect(() => {
    setCardIdx(0);
  }, [vibe, heat]);

  useEffect(() => {
    setTimeLeft(card.timerSec);
    setRunning(false);
  }, [card]);

  useEffect(() => {
    if (!running || timeLeft <= 0) {
      if (timeLeft <= 0) setRunning(false);
      return;
    }
    const id = window.setInterval(() => setTimeLeft((t) => (t <= 1 ? 0 : t - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, timeLeft]);

  const copyRoomInvite = async () => {
    const url =
      typeof window !== 'undefined'
        ? new URL(gameHref(geo.lang, 'room'), window.location.origin).toString()
        : gameHref(geo.lang, 'room');
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const vibeTabs: { id: LdrVibe; icon: string; ru: string; en: string }[] = [
    { id: 'video', icon: '📹', ru: 'Видеозвонок', en: 'Video Call' },
    { id: 'voice', icon: '🎙️', ru: 'Голосовые', en: 'Voice Notes' },
    { id: 'text', icon: '💬', ru: 'Переписка', en: 'Text Flirt' },
  ];

  const heatPills: { id: LdrHeat | 'all'; ru: string; en: string }[] = [
    { id: 'all', ru: 'Все уровни', en: 'All Levels' },
    { id: 'nezhno', ru: 'Нежно', en: 'Tender' },
    { id: 'teplo', ru: 'Тепло', en: 'Warm' },
    { id: 'goryacho', ru: 'Горячо 18+', en: 'Hot 18+' },
  ];

  return (
    <div className="m-page is-ldr">
      <VariantTopBar geo={geo} theme="noir" current="ldr" />

      <main className="m-container">
        <section className="m-hero">
          <span className="m-eyebrow">
            {isRu ? 'Режим 04 · Разные города и страны' : 'Mode 04 · Miles Apart'}
          </span>
          <h1>{isRu ? 'На расстоянии · Long-Distance' : 'Long-Distance Couples Mode'}</h1>
          <p>
            {isRu
              ? '18 заданий для пар в разных городах: работает в видеозвонке, голосовых и ночной переписке + мгновенная ссылка в комнату на два телефона.'
              : '18 curated prompts built for couples across cities or time zones — video calls, voice notes, and late-night texting.'}
          </p>
        </section>

        <div className="m-pills" role="group" aria-label="Format">
          {vibeTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`m-pill ${vibe === t.id ? 'is-on' : ''}`}
              onClick={() => setVibe(t.id)}
            >
              {t.icon} {isRu ? t.ru : t.en}
            </button>
          ))}
        </div>

        <div className="m-pills" style={{ marginTop: -8 }} role="group" aria-label="Heat filter">
          {heatPills.map((h) => (
            <button
              key={h.id}
              type="button"
              className={`m-pill ${heat === h.id ? 'is-on' : ''}`}
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => setHeat(h.id)}
            >
              {isRu ? h.ru : h.en}
            </button>
          ))}
        </div>

        <section className="m-card">
          <div className="ldr-card-display" style={{ marginTop: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#a5b4fc', textTransform: 'uppercase' }}>
                {vibeTabs.find((t) => t.id === card.vibe)?.icon}{' '}
                {isRu ? vibeTabs.find((t) => t.id === card.vibe)?.ru : vibeTabs.find((t) => t.id === card.vibe)?.en} ·{' '}
                {card.heat}
              </span>
              <span style={{ fontSize: 12, color: '#c8c2de' }}>
                {(cardIdx % deck.length) + 1} / {deck.length}
              </span>
            </div>

            <p className="ldr-card-text">{isRu ? card.ru : card.en}</p>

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
                  onClick={() => setCardIdx((i) => (i - 1 + deck.length) % deck.length)}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="m-btn m-btn-primary"
                  style={{ padding: '10px 18px', fontSize: 13 }}
                  onClick={() => setCardIdx((i) => (i + 1) % deck.length)}
                >
                  {isRu ? 'Следующая карта →' : 'Next Card →'}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="m-card" style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 26, margin: '0 0 8px' }}>
            {isRu ? 'Синхронная комната на 2 телефона' : 'Sync Live on 2 Phones'}
          </h2>
          <p style={{ margin: '0 0 16px', fontSize: 14, color: '#c4b8d1' }}>
            {isRu
              ? 'Отправь партнёру ссылку на живую комнату — вы проходите тайный опрос каждый у себя, а совпадения приходят обоим.'
              : 'Send your partner a live room link — answer privately on your own phones and watch matches appear together.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <a href={gameHref(geo.lang, 'room')} className="m-btn m-btn-primary">
              🔗 {isRu ? 'Открыть комнату' : 'Open 2-Phone Room'}
            </a>
            <button type="button" className="m-btn m-btn-ghost" onClick={copyRoomInvite}>
              {copied
                ? isRu
                  ? '✓ Ссылка скопирована!'
                  : '✓ Invite Link Copied!'
                : isRu
                ? '📋 Скопировать ссылку-приглашение'
                : '📋 Copy Invite Link'}
            </button>
          </div>
        </section>
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
