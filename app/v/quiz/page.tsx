'use client';

import React, { useEffect, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import { gameHref } from '../../../lib/variant-cards';
import { downloadDataUrl, renderStoryCardDataUrl } from '../../../lib/story-card';

type ArchetypeKey = 'magnetic' | 'explorers' | 'cozy' | 'spark';

interface QuizQuestion {
  qRu: string;
  qEn: string;
  options: { emoji: string; ru: string; en: string; trait: ArchetypeKey }[];
}

const QUESTIONS: QuizQuestion[] = [
  {
    qRu: 'Идеальное начало вашего вечера вдвоём — это...',
    qEn: 'Your ideal start to a night in together is...',
    options: [
      { emoji: '🕯️', ru: 'Свечи, плед, вкусная еда и долгий разговор', en: 'Candles, cozy food, and unhurried talk', trait: 'cozy' },
      { emoji: '🥂', ru: 'Музыка, лёгкий флирт и игра в взгляды', en: 'Music, playful flirting, and eye contact', trait: 'spark' },
      { emoji: '✨', ru: 'Что-то новое, чего мы ещё не пробовали', en: 'Trying something brand new together', trait: 'explorers' },
      { emoji: '🌹', ru: 'Медленные касания и полное внимание друг к другу', en: 'Slow touch and undivided presence', trait: 'magnetic' },
    ],
  },
  {
    qRu: 'Что быстрее всего создаёт между вами «ту самую» искру?',
    qEn: 'What sparks chemistry between you fastest?',
    options: [
      { emoji: '💬', ru: 'Откровенные вопросы, которые сближают', en: 'Honest questions that bring us closer', trait: 'cozy' },
      { emoji: '😏', ru: 'Дразнящие намёки и лёгкое напряжение', en: 'Teasing hints and playful tension', trait: 'spark' },
      { emoji: '🎲', ru: 'Элемент случайности — кубики или рулетка', en: 'A touch of surprise — dice or a wheel', trait: 'explorers' },
      { emoji: '💋', ru: 'Долгие поцелуи и тактильность без спешки', en: 'Lingering kisses and slow touch', trait: 'magnetic' },
    ],
  },
  {
    qRu: 'Как вы относитесь к смелым экспериментам?',
    qEn: 'How do you feel about bold new ideas?',
    options: [
      { emoji: '🤍', ru: 'Любим комфорт и постепенность', en: 'We prefer comfort and going gradually', trait: 'cozy' },
      { emoji: '🔥', ru: 'Всегда «да», если оба этого хотят тайно', en: 'Always yes when both secretly want it', trait: 'explorers' },
      { emoji: '💫', ru: 'Обожаем красивую романтику с перчинкой', en: 'We love classic romance with a spicy twist', trait: 'magnetic' },
      { emoji: '⚡', ru: 'Любим смех, флирт и лёгкую дерзость', en: 'We love laughter, flirting, and cheeky dares', trait: 'spark' },
    ],
  },
  {
    qRu: 'Какая музыка лучше подойдёт к вашему вечеру?',
    qEn: 'Pick the soundtrack for your evening:',
    options: [
      { emoji: '🎸', ru: 'Тёплый инди или акустика на фоне', en: 'Warm indie or soft acoustic', trait: 'cozy' },
      { emoji: '🎷', ru: 'Медленный R&B, соул или джаз', en: 'Slow R&B, soul, or late-night jazz', trait: 'magnetic' },
      { emoji: '🎧', ru: 'Глубокий электронный грув / lo-fi', en: 'Deep electronic groove / dark lo-fi', trait: 'explorers' },
      { emoji: '💃', ru: 'Ритмичный поп, под который хочется танцевать', en: 'Upbeat rhythm you want to move to', trait: 'spark' },
    ],
  },
  {
    qRu: 'Сколько времени вы готовы посвятить игре вдвоём?',
    qEn: 'How long do you want your date-night game to last?',
    options: [
      { emoji: '⏱️', ru: '15 минут — быстрый разогрев', en: '15 minutes — a quick spark', trait: 'spark' },
      { emoji: '🌙', ru: 'Час-полтора — полноценный сценарий вечера', en: '60–90 minutes — a full guided evening', trait: 'magnetic' },
      { emoji: '☕', ru: 'Весь вечер с паузами на разговоры', en: 'All evening with pauses to talk', trait: 'cozy' },
      { emoji: '🚀', ru: 'Пока не закончатся самые смелые карты', en: 'Until the boldest cards are gone', trait: 'explorers' },
    ],
  },
  {
    qRu: 'Главный супернавык вашей пары — это...',
    qEn: 'Your couple’s biggest superpower is...',
    options: [
      { emoji: '🫶', ru: 'Чувствовать друг друга с полуслова', en: 'Understanding each other without words', trait: 'cozy' },
      { emoji: '🔥', ru: 'Притяжение, которое не гаснет со временем', en: 'Chemistry that never fades', trait: 'magnetic' },
      { emoji: '🎭', ru: 'Умение удивлять и пробовать новое', en: 'Keeping things surprising and fresh', trait: 'explorers' },
      { emoji: '✨', ru: 'Флиртовать так, будто вы на первом свидании', en: 'Flirting like it’s still the first date', trait: 'spark' },
    ],
  },
];

const ARCHETYPES: Record<
  ArchetypeKey,
  {
    titleRu: string;
    titleEn: string;
    descRu: string;
    descEn: string;
    recRu: string;
    recEn: string;
    tagsRu: string[];
    tagsEn: string[];
    score: number;
    palette: 'quiz-magnetic' | 'quiz-explorers' | 'quiz-cozy' | 'quiz-spark';
  }
> = {
  magnetic: {
    titleRu: 'Магнитная классика',
    titleEn: 'Magnetic Classics',
    descRu: 'Ваша сила — в медленном напряжении, тактильности и умении растворяться друг в друге. Вам идеально зайдут уровни «Тепло» и «Горячо».',
    descEn: 'Your magic is slow tension, touch, and undivided focus. You’ll love the Warm and Hot levels in YesYes.',
    recRu: 'Рекомендуем начать с уровня «Тепло» → «Горячо»',
    recEn: 'Best start: Warm → Hot deck',
    tagsRu: ['Тактильность', 'Химия', 'Медленный ритм'],
    tagsEn: ['Touch', 'Chemistry', 'Slow Burn'],
    score: 96,
    palette: 'quiz-magnetic',
  },
  explorers: {
    titleRu: 'Ночные исследователи',
    titleEn: 'Midnight Explorers',
    descRu: 'Вы любите новизну, тайные желания и элемент игры. Тайный опрос YesYes откроет совпадения, о которых вы оба стеснялись сказать вслух.',
    descEn: 'You thrive on novelty, secret wishes, and playful surprises. YesYes’s private survey will surface matches neither of you said out loud yet.',
    recRu: 'Рекомендуем «Тайный опрос» + уровень «Смело»',
    recEn: 'Best start: Secret Survey + Bold deck',
    tagsRu: ['Новизна', 'Тайный мэтч', 'Смело 18+'],
    tagsEn: ['Novelty', 'Secret Match', 'Bold 18+'],
    score: 94,
    palette: 'quiz-explorers',
  },
  cozy: {
    titleRu: 'Тёплый уют',
    titleEn: 'Warm & Cozy',
    descRu: 'Для вас близость начинается с доверия, смеха и искренних разговоров. Уровни «Нежно» и «Тепло» превратят обычный вечер в особенное свидание.',
    descEn: 'Intimacy starts with trust, laughter, and real conversation. Tender & Warm decks turn an ordinary evening into a memorable date.',
    recRu: 'Рекомендуем начать с уровня «Нежно»',
    recEn: 'Best start: Tender → Warm deck',
    tagsRu: ['Доверие', 'Разговоры', 'Нежно'],
    tagsEn: ['Trust', 'Deep Talk', 'Tender'],
    score: 93,
    palette: 'quiz-cozy',
  },
  spark: {
    titleRu: 'Искрящийся флирт',
    titleEn: 'Electric Flirt',
    descRu: 'Лёгкость, игра и азарт — ваш главный язык любви. Вам идеально подойдут «Кубики страсти», «Колесо желаний» и быстрый старт на два телефона.',
    descEn: 'Playfulness and cheeky chemistry are your love language. Passion Dice, Desire Roulette, and 2-phone rooms were made for you.',
    recRu: 'Рекомендуем «Кубики» + «Колесо желаний»',
    recEn: 'Best start: Passion Dice + Desire Roulette',
    tagsRu: ['Флирт', 'Азарт', 'Искра'],
    tagsEn: ['Flirt', 'Playful', 'Electric'],
    score: 95,
    palette: 'quiz-spark',
  },
};

export default function CoupleQuizPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<ArchetypeKey[]>([]);
  const [storyUrl, setStoryUrl] = useState('');

  const finished = answers.length >= QUESTIONS.length;

  const resultKey: ArchetypeKey = (() => {
    const counts: Record<ArchetypeKey, number> = { magnetic: 0, explorers: 0, cozy: 0, spark: 0 };
    answers.forEach((a) => {
      counts[a] += 1;
    });
    return (Object.keys(counts) as ArchetypeKey[]).sort((a, b) => counts[b] - counts[a])[0];
  })();

  const archetype = ARCHETYPES[resultKey];

  useEffect(() => {
    if (!finished) return;
    const url = renderStoryCardDataUrl({
      eyebrow: isRu ? 'АРХЕТИП НАШЕЙ ПАРЫ · YESYES' : 'OUR COUPLE ARCHETYPE · YESYES',
      metricLabel: isRu ? 'Индекс химии' : 'Chemistry Score',
      metricValue: `${archetype.score}%`,
      title: isRu ? archetype.titleRu : archetype.titleEn,
      subtitle: isRu ? archetype.descRu : archetype.descEn,
      tags: isRu ? archetype.tagsRu : archetype.tagsEn,
      badgeText: isRu ? archetype.recRu : archetype.recEn,
      footerNote: isRu ? 'Узнай архетип своей пары за 60 сек:' : 'Find your couple archetype in 60s:',
      palette: archetype.palette,
    });
    setStoryUrl(url);
  }, [finished, isRu, archetype]);

  const pickOption = (trait: ArchetypeKey) => {
    setAnswers((prev) => [...prev, trait]);
    setStep((s) => s + 1);
  };

  const resetQuiz = () => {
    setAnswers([]);
    setStep(0);
    setStoryUrl('');
  };

  return (
    <div className="m-page">
      <VariantTopBar geo={geo} theme="noir" current="quiz" />

      <main className="m-container">
        <section className="m-hero">
          <span className="m-eyebrow">
            {isRu ? 'Режим 06 · Виральный лид-магнит для TikTok / TG' : 'Mode 06 · 60-Sec Viral Quiz'}
          </span>
          <h1>{isRu ? 'Тест совместимости за 60 секунд' : '60-Sec Couple Chemistry Quiz'}</h1>
          <p>
            {isRu
              ? '6 быстрых вопросов → ваш архетип пары, индекс химии и готовая карточка для Stories + прямой вход в игру.'
              : '6 fast questions → your couple archetype, chemistry score, downloadable Stories card, and 1-tap launch into YesYes.'}
          </p>
        </section>

        {!finished ? (
          <section className="m-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#bfb4cd', marginBottom: 8 }}>
              <span>
                {isRu ? `Вопрос ${step + 1} из ${QUESTIONS.length}` : `Question ${step + 1} of ${QUESTIONS.length}`}
              </span>
              <span>{Math.round((step / QUESTIONS.length) * 100)}%</span>
            </div>
            <div className="val-progress-track">
              <div
                className="val-progress-fill"
                style={{ width: `${Math.round(((step + 1) / QUESTIONS.length) * 100)}%` }}
              />
            </div>

            <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 28, margin: '8px 0 4px' }}>
              {isRu ? QUESTIONS[step].qRu : QUESTIONS[step].qEn}
            </h2>

            <div className="quiz-options">
              {QUESTIONS[step].options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="quiz-opt"
                  onClick={() => pickOption(opt.trait)}
                >
                  <span className="quiz-opt-emoji">{opt.emoji}</span>
                  <span>{isRu ? opt.ru : opt.en}</span>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section className="m-card">
            <div className="story-preview-wrap">
              <div>
                <span className="m-eyebrow">
                  {isRu ? `Индекс химии: ${archetype.score}%` : `Chemistry Score: ${archetype.score}%`}
                </span>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 34, margin: '4px 0 10px' }}>
                  {isRu ? archetype.titleRu : archetype.titleEn}
                </h2>
                <p style={{ margin: '0 0 14px', fontSize: 15, color: '#dfd6ea', lineHeight: 1.55 }}>
                  {isRu ? archetype.descRu : archetype.descEn}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
                  {(isRu ? archetype.tagsRu : archetype.tagsEn).map((tag) => (
                    <span key={tag} className="secret-badge">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'grid', gap: 10 }}>
                  <a href={gameHref(geo.lang, 'room')} className="m-btn m-btn-primary m-btn-full">
                    💘 {isRu ? 'Начать игру YesYes вдвоём →' : 'Start Playing YesYes Together →'}
                  </a>
                  <button
                    type="button"
                    className="m-btn m-btn-ghost m-btn-full"
                    onClick={() => storyUrl && downloadDataUrl(storyUrl, 'yesyes-couple-quiz.png')}
                    disabled={!storyUrl}
                  >
                    ⬇ {isRu ? 'Скачать результат для Stories (PNG)' : 'Download Stories Result Card (PNG)'}
                  </button>
                  <button
                    type="button"
                    className="m-btn m-btn-ghost m-btn-full"
                    onClick={resetQuiz}
                  >
                    ↺ {isRu ? 'Пройти тест заново' : 'Retake Quiz'}
                  </button>
                </div>
              </div>

              <div>
                {storyUrl && (
                  <img
                    src={storyUrl}
                    alt={isRu ? 'Карточка результата теста' : 'Couple quiz Stories card'}
                    className="story-preview-img"
                  />
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
