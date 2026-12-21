'use client';

import React, { useMemo, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import { cardsByLevel, gameHref, type LevelId } from '../../../lib/variant-cards';

interface PseoTopic {
  id: string;
  slugEn: string;
  slugRu: string;
  tabRu: string;
  tabEn: string;
  h1Ru: string;
  h1En: string;
  metaRu: string;
  metaEn: string;
  introRu: string;
  introEn: string;
  level: LevelId;
  cardOffset: number;
  faqs: { qRu: string; aRu: string; qEn: string; aEn: string }[];
  hreflangs: { code: string; url: string }[];
}

const TOPICS: PseoTopic[] = [
  {
    id: 'home-no-alcohol',
    slugEn: '/ideas/couples-game-at-home-no-alcohol/',
    slugRu: '/ru/ideas/fanty-dlya-par-doma-bez-alkogolya/',
    tabRu: 'Фанты дома (без алкоголя)',
    tabEn: 'At-Home Game (No Alcohol)',
    h1Ru: 'Фанты для пар дома без алкоголя: 30 идей на уютный вечер',
    h1En: 'At-Home Couples Game (No Alcohol): 30 Cozy Date-Night Ideas',
    metaRu: 'Играйте вдвоём дома без неловких заданий: тайный опрос совпадений и мягкие карточки прямо в браузере.',
    metaEn: 'Play together at home with zero awkward dares: private desire matching and warm cards right in your browser.',
    introRu: 'Большинство «игр для пар» завязаны на шотах и случайных вызовах. В YesYes вы за 2 минуты отмечаете «Хочу / Может / Нет», и колода собирается только из ваших общих «Да» — идеально для спокойного вечера с чаем и свечами.',
    introEn: 'Most couples games rely on drinking rules and random dares. YesYes runs a 2-minute private survey first so your deck contains only mutual matches — perfect for a relaxed, cozy night in.',
    level: 'nezhno',
    cardOffset: 0,
    faqs: [
      {
        qRu: 'Нужно ли скачивать приложение или регистрироваться?',
        aRu: 'Нет, игра открывается прямо в браузере на одном или двух телефонах. Ответы не хранятся на сервере.',
        qEn: 'Do we need to install an app or sign up?',
        aEn: 'No — it runs directly in Safari or Chrome on one or two phones with zero registration.',
      },
      {
        qRu: 'Что если наши желания не совпадут?',
        aRu: 'Никто не увидит чужие «Нет». А если совпадений мало, YesYes мягко добавит тёплые карточки-разминку.',
        qEn: 'What if we don’t match on certain cards?',
        aEn: 'Neither partner ever sees a “No”. If matches are low, YesYes tops up the deck with warm icebreakers.',
      },
    ],
    hreflangs: [
      { code: 'en', url: 'yesyesgame.app/ideas/couples-game-at-home/' },
      { code: 'ru', url: 'yesyesgame.app/ru/ideas/fanty-doma/' },
      { code: 'de', url: 'yesyesgame.app/de/ideen/paare-spiel-zuhause/' },
      { code: 'es', url: 'yesyesgame.app/es/ideas/juegos-pareja-casa/' },
      { code: 'fr', url: 'yesyesgame.app/fr/idees/jeu-couple-maison/' },
      { code: 'pl', url: 'yesyesgame.app/pl/pomysly/gra-dla-par-w-domu/' },
    ],
  },
  {
    id: 'ldr-date',
    slugEn: '/ideas/long-distance-date-night/',
    slugRu: '/ru/ideas/idei-svidaniya-na-rasstoyanii/',
    tabRu: 'Свидание на расстоянии',
    tabEn: 'Long-Distance Date Night',
    h1Ru: 'Идеи свидания на расстоянии: как провести вечер по видеосвязи',
    h1En: 'Long-Distance Date Night Ideas: Play Together Over Video Call',
    metaRu: 'Синхронная комната на два телефона в разных городах: тайный опрос, тёплые вопросы и мини-фанты для звонка.',
    metaEn: 'Two-phone synced room across any distance: private matching, warm prompts, and playful dares for video calls.',
    introRu: 'Когда между вами сотни километров, обычные созвоны «как прошёл день?» быстро приедаются. Откройте одну комнату YesYes по ссылке: вы тянете карточки синхронно, видите ход партнёра и чувствуете себя в одной комнате.',
    introEn: 'When miles separate you, routine “how was your day?” calls get repetitive fast. Share one YesYes room link to draw cards in sync and turn a video call into a real date.',
    level: 'teplo',
    cardOffset: 2,
    faqs: [
      {
        qRu: 'Работает ли комната, если мы в разных странах?',
        aRu: 'Да, подключение идёт через защищённую P2P-комнату по 5-значному коду или ссылке — работает между любыми городами.',
        qEn: 'Does the two-phone room work across countries?',
        aEn: 'Yes — join via a 5-character code or link from any city or time zone.',
      },
      {
        qRu: 'Подходят ли карточки для переписки и голосовых?',
        aRu: 'Да, у нас есть отдельный режим «На расстоянии (LDR)» для видеозвонков, голосовых и ночных сообщений.',
        qEn: 'Are cards adapted for voice notes and chat?',
        aEn: 'Yes — our dedicated LDR mode includes prompts built for video calls, voice memos, and texting.',
      },
    ],
    hreflangs: [
      { code: 'en', url: 'yesyesgame.app/ideas/long-distance-date/' },
      { code: 'ru', url: 'yesyesgame.app/ru/ideas/svidanie-na-rasstoyanii/' },
      { code: 'de', url: 'yesyesgame.app/de/ideen/fernbeziehung-date/' },
      { code: 'es', url: 'yesyesgame.app/es/ideas/cita-a-distancia/' },
      { code: 'fr', url: 'yesyesgame.app/fr/idees/soiree-a-distance/' },
      { code: 'pl', url: 'yesyesgame.app/pl/pomysly/randka-na-odleglosc/' },
    ],
  },
  {
    id: 'valentine-games',
    slugEn: '/ideas/romantic-valentines-day-games/',
    slugRu: '/ru/ideas/romanticheskie-igry-na-14-fevralya/',
    tabRu: 'Игры на 14 февраля',
    tabEn: 'Valentine’s Day Games',
    h1Ru: 'Романтические игры на 14 февраля: сценарий вечера в 3 акта',
    h1En: 'Romantic Valentine’s Day Games for Couples: 3-Act Evening Script',
    metaRu: 'Готовый квест на День святого Валентина для двоих: от тёплых признаний до яркого финала без неловкости.',
    metaEn: 'Ready-to-play Valentine’s evening quest for two: from warm confessions to an unforgettable finale.',
    introRu: 'Вместо банального ужина в шумном ресторане соберите собственный сценарий вечера: Акт 1 — тёплый разговор, Акт 2 — флирт и близость, Акт 3 — только ваши совпадения. В конце можно скачать открытку для Stories без спойлеров.',
    introEn: 'Skip the crowded restaurant and run a curated 3-act date night at home: Warmth, Flirt, and Mutual Matches — finishing with a spoiler-free Stories keepsake card.',
    level: 'goryacho',
    cardOffset: 0,
    faqs: [
      {
        qRu: 'Сколько времени занимает квест на 14 февраля?',
        aRu: 'Вы сами выбираете длину: 12 карточек (25 минут), 24 (45 минут) или 36 на весь вечер.',
        qEn: 'How long does the Valentine’s quest take?',
        aEn: 'You pick the length: 12 cards (~25 min), 24 (~45 min), or 36 for the whole evening.',
      },
      {
        qRu: 'Можно ли подарить такой вечер партнёру?',
        aRu: 'Да, в конструкторе «Подарочный квест» можно вписать ваши имена и 2 личных воспоминания.',
        qEn: 'Can I gift a personalized evening to my partner?',
        aEn: 'Yes — our Gift Quest Builder embeds your names and 2 personal memories into an unwrap link.',
      },
    ],
    hreflangs: [
      { code: 'en', url: 'yesyesgame.app/ideas/valentines-day-games/' },
      { code: 'ru', url: 'yesyesgame.app/ru/ideas/igry-na-14-fevralya/' },
      { code: 'de', url: 'yesyesgame.app/de/ideen/valentinstag-spiele/' },
      { code: 'es', url: 'yesyesgame.app/es/ideas/juegos-san-valentin/' },
      { code: 'fr', url: 'yesyesgame.app/fr/idees/jeux-saint-valentin/' },
      { code: 'pl', url: 'yesyesgame.app/pl/pomysly/gry-na-walentynki/' },
    ],
  },
  {
    id: 'deep-questions',
    slugEn: '/ideas/deep-conversation-questions-couples/',
    slugRu: '/ru/ideas/voprosy-dlya-glubokogo-razgovora/',
    tabRu: 'Вопросы для разговора',
    tabEn: 'Deep Conversation Questions',
    h1Ru: 'Вопросы для глубокого разговора в паре: как снова узнать друг друга',
    h1En: 'Deep Conversation Questions for Couples to Spark Real Closeness',
    metaRu: '50+ деликатных вопросов для пар на первом году и после 5 лет вместе — попробуйте 3 карточки прямо в статье.',
    metaEn: '50+ thoughtful questions for new and long-term couples — try 3 playable cards right inside this guide.',
    introRu: 'Даже пары, которые вместе много лет, часто обсуждают только планы и быт. Попробуйте 3 случайные карточки из уровня «Нежно» прямо ниже — без перехода на другие сайты.',
    introEn: 'Even couples together for years can slip into logistics-only talk. Try 3 live cards from our “Tender” deck right below without leaving the page.',
    level: 'nezhno',
    cardOffset: 5,
    faqs: [
      {
        qRu: 'Подойдёт ли это для нового знакомства?',
        aRu: 'Да, уровень «Нежно» полностью безопасен и деликатен — подходит даже для третьего свидания.',
        qEn: 'Is this safe for newer couples?',
        aEn: 'Yes — the “Tender” level is warm, thoughtful, and comfortable even on early dates.',
      },
      {
        qRu: 'Почему встроенный виджет важен для SEO?',
        aRu: 'Посетитель сразу взаимодействует с карточками на странице — время на сайте растёт, отказы падают, и Google/Яндекс поднимают страницу в топ.',
        qEn: 'Why embed a playable widget inside SEO articles?',
        aEn: 'Visitors interact within seconds — boosting dwell time, slashing bounce rate, and converting organic traffic straight into rooms.',
      },
    ],
    hreflangs: [
      { code: 'en', url: 'yesyesgame.app/ideas/deep-questions-couples/' },
      { code: 'ru', url: 'yesyesgame.app/ru/ideas/glubokie-voprosy-pare/' },
      { code: 'de', url: 'yesyesgame.app/de/ideen/tiefe-fragen-paare/' },
      { code: 'es', url: 'yesyesgame.app/es/ideas/preguntas-profundas/' },
      { code: 'fr', url: 'yesyesgame.app/fr/idees/questions-profondes/' },
      { code: 'pl', url: 'yesyesgame.app/pl/pomysly/glebokie-pytania/' },
    ],
  },
];

export default function PseoHubPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';

  const [topicId, setTopicId] = useState(TOPICS[0].id);
  const [widgetIdx, setWidgetIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const topic = TOPICS.find((t) => t.id === topicId) ?? TOPICS[0];

  const widgetCards = useMemo(
    () => cardsByLevel(topic.level).slice(topic.cardOffset, topic.cardOffset + 3),
    [topic]
  );
  const activeCard = widgetCards[widgetIdx % Math.max(1, widgetCards.length)];

  function selectTopic(id: string) {
    setTopicId(id);
    setWidgetIdx(0);
    setOpenFaq(0);
  }

  return (
    <div className="m-page is-pseo">
      <VariantTopBar geo={geo} theme="noir" current="pseo" />

      <main className="m-container">
        <section className="m-hero">
          <span className="m-eyebrow">
            {isRu ? 'Programmatic SEO · 1 000 страниц на 6 языках' : 'Programmatic SEO · 1,000 Pages × 6 Languages'}
          </span>
          <h1>
            {isRu
              ? 'pSEO-хаб YesYes для Google и Яндекса'
              : 'YesYes Programmatic SEO Architecture'}
          </h1>
          <p>
            {isRu
              ? 'Переключайте темы ниже, чтобы увидеть шаблон SEO-страницы: SERP-сниппет, встроенный игровой виджет внутри статьи (против отказов), FAQPage Schema и карту hreflang на 6 языков.'
              : 'Switch topics below to inspect our live pSEO template: SERP snippet, zero-bounce playable card widget embedded inside the article, FAQPage Schema, and 6-language hreflang map.'}
          </p>
        </section>

        {/* Topic Switcher */}
        <div className="m-pills">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={'m-pill' + (topicId === t.id ? ' is-on' : '')}
              onClick={() => selectTopic(t.id)}
            >
              {isRu ? t.tabRu : t.tabEn}
            </button>
          ))}
        </div>

        {/* SERP Preview */}
        <section className="m-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#38bdf8' }}>
              {isRu ? 'Превью в выдаче Google / Яндекс' : 'Google / Yandex SERP Preview'}
            </span>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#4ade80', background: 'rgba(74,222,128,0.14)', padding: '3px 10px', borderRadius: 999 }}>
              JSON-LD: Article + FAQPage ✓
            </span>
          </div>

          <div className="w2-serp">
            <div className="w2-serp-url">
              https://yesyesgame.app{isRu ? topic.slugRu : topic.slugEn}
            </div>
            <h3 className="w2-serp-title">{isRu ? topic.h1Ru : topic.h1En}</h3>
            <p className="w2-serp-desc">{isRu ? topic.metaRu : topic.metaEn}</p>
          </div>

          {/* Article H1 + Embedded Playable Widget */}
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 32, lineHeight: 1.15, margin: '8px 0 10px' }}>
            {isRu ? topic.h1Ru : topic.h1En}
          </h2>
          <p style={{ fontSize: 14, color: '#c6bfd6', lineHeight: 1.6, margin: '0 0 18px' }}>
            {isRu ? topic.introRu : topic.introEn}
          </p>

          {/* Embedded 3-Card Interactive Widget */}
          {activeCard && (
            <div className="w2-copy-box" style={{ borderColor: 'rgba(244,107,142,0.4)', background: 'rgba(244,107,142,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f4729b' }}>
                  {isRu
                    ? 'Встроенный виджет в статье · Карта ' + (widgetIdx + 1) + ' из ' + widgetCards.length
                    : 'Embedded Article Widget · Card ' + (widgetIdx + 1) + ' of ' + widgetCards.length}
                </span>
                <span style={{ fontSize: 11, color: '#cbd5e1' }}>
                  {isRu ? 'Удерживает на странице' : 'Zero-bounce interactive hook'}
                </span>
              </div>
              <p style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 24, lineHeight: 1.28, margin: '0 0 14px', color: '#fff' }}>
                {isRu ? activeCard.text_ru : activeCard.text_en}
              </p>
              <div className="w2-actions" style={{ marginTop: 0 }}>
                <button
                  type="button"
                  className="m-btn m-btn-ghost"
                  style={{ padding: '9px 14px', fontSize: 13 }}
                  onClick={() => setWidgetIdx((i) => (i + 1) % widgetCards.length)}
                >
                  {isRu ? 'Попробовать следующую карточку →' : 'Try next card →'}
                </button>
                <a href={gameHref(geo.lang, 'room')} className="m-btn m-btn-primary" style={{ padding: '9px 16px', fontSize: 13 }}>
                  {isRu ? 'Открыть всю колоду (340 карт)' : 'Play full 340-card deck'}
                </a>
              </div>
            </div>
          )}
        </section>

        {/* FAQ Accordion with FAQPage Schema */}
        <section className="m-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
            <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 26, margin: 0 }}>
              {isRu ? 'Частые вопросы (FAQPage Schema)' : 'Structured FAQ (FAQPage Schema)'}
            </h3>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#38bdf8' }}>schema.org/FAQPage</span>
          </div>

          {topic.faqs.map((f, idx) => (
            <div key={idx} className="w2-faq-item">
              <button
                type="button"
                className="w2-faq-btn"
                aria-expanded={openFaq === idx}
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
              >
                <span>{isRu ? f.qRu : f.qEn}</span>
                <span>{openFaq === idx ? '−' : '+'}</span>
              </button>
              {openFaq === idx && (
                <p className="w2-faq-ans">{isRu ? f.aRu : f.aEn}</p>
              )}
            </div>
          ))}
        </section>

        {/* Internal Link Cluster + 6-Language hreflang Map */}
        <section className="m-card">
          <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 24, margin: '0 0 6px' }}>
            {isRu ? 'Перелинковка кластера (Internal Link Mesh)' : 'Internal Link Cluster Mesh'}
          </h3>
          <div className="w2-cluster-grid">
            {TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={'w2-cluster-btn' + (t.id === topic.id ? ' is-on' : '')}
                onClick={() => selectTopic(t.id)}
              >
                {isRu ? '→ ' + t.tabRu : '→ ' + t.tabEn}
              </button>
            ))}
          </div>

          <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 24, margin: '22px 0 4px' }}>
            {isRu ? 'Карта hreflang на 6 языков (EN / RU / DE / ES / FR / PL)' : '6-Language hreflang Map (EN / RU / DE / ES / FR / PL)'}
          </h3>
          <div className="w2-hreflang-grid">
            {topic.hreflangs.map((h) => (
              <div key={h.code} className="w2-hreflang-pill">
                <strong>hreflang=&quot;{h.code}&quot;</strong>
                <span>{h.url}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
