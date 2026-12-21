'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useVariantGeo } from '../../../lib/use-variant-geo';
import { GeoVpnTester, VariantTopBar } from '../../../components/variants/GeoVpnTester';
import { renderStoryCardDataUrl } from '../../../lib/story-card';
import { gameHref } from '../../../lib/variant-cards';

type TabId = 'hint' | 'spark' | 'dare';
type ScenarioId = 'tonight' | 'makeup' | 'miss' | 'netflix';

interface HintOption {
  badgeRu: string;
  badgeEn: string;
  titleRu: string;
  titleEn: string;
  bodyRu: string;
  bodyEn: string;
  tgRu: string;
  tgEn: string;
}

const SCENARIOS: {
  id: ScenarioId;
  labelRu: string;
  labelEn: string;
  options: HintOption[];
}[] = [
  {
    id: 'tonight',
    labelRu: 'Намекнуть на вечер',
    labelEn: 'Hint at tonight',
    options: [
      {
        badgeRu: 'СРОЧНОЕ БРОНИРОВАНИЕ',
        badgeEn: 'URGENT BOOKING',
        titleRu: 'Рейс «Диван → Спальня» без пересадок',
        titleEn: 'Direct flight: Sofa → Bedroom',
        bodyRu: 'Ручная кладь — только ты. Остальное выберем в тайном опросе YesYes, чтобы без неловких намёков.',
        bodyEn: 'Carry-on only: just you. We pick the rest in YesYes’s private survey — zero awkward guessing.',
        tgRu: 'Официальное уведомление: сегодня в 21:00 открыта посадка на наш вечер. Пройди 2-минутный опрос в YesYes, совпадения покажу только я 😉 yesyesgame.app',
        tgEn: 'Boarding notice: our private date night departs at 9 PM. Take the 2-min YesYes survey — only matches show up 😉 yesyesgame.app',
      },
      {
        badgeRu: 'ТАРИФ «БЕЗ ЛИШНИХ СЛОВ»',
        badgeEn: 'ZERO-AWKWARDNESS FARE',
        titleRu: 'Хватит обсуждать, что заказать на ужин',
        titleEn: 'Enough debating what to order for dinner',
        bodyRu: 'Давай сегодня закажем 15 минут внимания друг к другу и колоду совпадений. Отказы никто не увидит.',
        bodyEn: 'Tonight we order 15 minutes of undivided attention and a deck of mutual matches. Neither sees a “no”.',
        tgRu: 'Предложение, от которого глупо отказываться: телефон на беззвучный, открываем YesYes и смотрим, что у нас совпадёт сегодня вечером 🔥 yesyesgame.app',
        tgEn: 'Unbeatable offer: phones on silent, open YesYes, and let’s see what we both secretly picked tonight 🔥 yesyesgame.app',
      },
    ],
  },
  {
    id: 'makeup',
    labelRu: 'После мелкой ссоры',
    labelEn: 'After a tiny argument',
    options: [
      {
        badgeRu: 'МИРНЫЙ ДОГОВОР 2.0',
        badgeEn: 'PEACE TREATY 2.0',
        titleRu: 'Кто прав — не важно. Важно, как мы миримся',
        titleEn: 'Who was right? Doesn’t matter. How we make up does',
        bodyRu: 'Предлагаю закрыть спор официальным перемирием на уровне «Нежно» или сразу «Тепло».',
        bodyEn: 'Proposing an official truce starting on “Tender” — or skipping straight to “Warm”.',
        tgRu: 'Ладно, я готов(а) подписать мирный договор. Условия простые: обнимаемся и вытягиваем 5 карточек в YesYes 💛 yesyesgame.app',
        tgEn: 'Okay, I’m ready to sign the peace treaty. Simple terms: a hug + 5 cards on YesYes 💛 yesyesgame.app',
      },
      {
        badgeRu: 'КОМПЕНСАЦИЯ ЗА ЗАДЕРЖКУ',
        badgeEn: 'DELAY COMPENSATION',
        titleRu: 'Извини за турбулентность. Пересаживаю в бизнес-класс',
        titleEn: 'Sorry for the turbulence. Upgrading us to business class',
        bodyRu: 'С меня твой любимый напиток и 20 минут без споров о том, кто не вынес мусор.',
        bodyEn: 'My treat: your favorite drink and 20 minutes with zero talk about whose turn it is to do dishes.',
        tgRu: 'Приношу извинения за дневную турбулентность ✈️ Вечером пересаживаю тебя в бизнес-класс в YesYes: yesyesgame.app',
        tgEn: 'Apologies for today’s turbulence ✈️ Upgrading our evening to business class on YesYes: yesyesgame.app',
      },
    ],
  },
  {
    id: 'miss',
    labelRu: 'Давно не виделись',
    labelEn: 'Missed each other',
    options: [
      {
        badgeRu: 'РЕЖИМ «НАВЕРСТАТЬ»',
        badgeEn: 'CATCH-UP MODE',
        titleRu: 'Слишком много работы, слишком мало нас',
        titleEn: 'Too many deadlines, not enough us',
        bodyRu: 'У нас накопился долг по объятиям и нормальному вечеру вдвоём. Гасим сегодня без рассрочки.',
        bodyEn: 'We’ve got an overdue balance of hugs and an actual evening together. Settling it in full tonight.',
        tgRu: 'Накопился критический дефицит тебя. Сегодня закрываем все рабочие вкладки и открываем YesYes ❤️ yesyesgame.app',
        tgEn: 'Critical shortage of you detected. Closing all work tabs tonight and opening YesYes ❤️ yesyesgame.app',
      },
      {
        badgeRu: 'ЧАРТЕР ДЛЯ ДВОИХ',
        badgeEn: 'PRIVATE CHARTER FOR TWO',
        titleRu: 'Отменяй всё — у нас свидание дома',
        titleEn: 'Cancel everything — we have a date at home',
        bodyRu: 'Даже ехать никуда не надо: два телефона, 3 минуты на тайный опрос и колода только под нас двоих.',
        bodyEn: 'Zero commute required: two phones, 3 minutes for the secret survey, and a deck built just for us.',
        tgRu: 'Давно не были просто вдвоём. Забронировал(а) нам вечер без спешки — заходи в комнату YesYes: yesyesgame.app',
        tgEn: 'Way too long since we had an unhurried night. Booked us a private evening — join our YesYes room: yesyesgame.app',
      },
    ],
  },
  {
    id: 'netflix',
    labelRu: 'Хватит смотреть сериал',
    labelEn: 'Stop watching TV',
    options: [
      {
        badgeRu: 'СПОЙЛЕР ВЕЧЕРА',
        badgeEn: 'TONIGHT’S SPOILER',
        titleRu: 'Сериал подождёт. Мы интереснее 4-го сезона',
        titleEn: 'The show can wait. We’re better than Season 4',
        bodyRu: 'Ставим на паузу на 25 минут и проверяем, какие желания у нас совпали. Спойлер: будет лучше финала.',
        bodyEn: 'Hit pause for 25 minutes and see which desires matched. Spoiler: better plot twist than the finale.',
        tgRu: 'Предлагаю поставить сериал на паузу и включить интерактивный сезон с нами в главных ролях 🎬 yesyesgame.app',
        tgEn: 'Let’s pause the show and play an interactive episode starring us 🎬 yesyesgame.app',
      },
      {
        badgeRu: 'ХВАТИТ СКРОЛЛИТЬ',
        badgeEn: 'STOP SCROLLING',
        titleRu: 'Лимит тиктоков на сегодня исчерпан',
        titleEn: 'Daily scrolling quota exceeded',
        bodyRu: 'Вместо 40 минут в разных углах дивана — одна игра на два телефона, где каждый отвечает тайно.',
        bodyEn: 'Instead of 40 minutes on opposite ends of the couch — one two-phone game where every answer stays private.',
        tgRu: 'Откладываем рилсы на 20 минут? Запускаю комнату в YesYes, проверь, что у нас совпадёт 😏 yesyesgame.app',
        tgEn: 'Pausing Reels for 20 minutes? Starting a YesYes room — let’s see what matches 😏 yesyesgame.app',
      },
    ],
  },
];

const CHEEKY_DARES = [
  {
    tagRu: 'Быстрый фант · Нежно',
    tagEn: 'Quick Dare · Tender',
    ru: 'Назови 3 мелочи в партнёре, которые до сих пор тебя цепляют, — глядя прямо в глаза, не отводя взгляд.',
    en: 'Name 3 tiny things about your partner that still pull you in — keeping eye contact the whole time.',
  },
  {
    tagRu: 'Быстрый фант · Флирт',
    tagEn: 'Quick Dare · Flirt',
    ru: 'Прошепчи на ухо план на ближайший час так, будто вокруг полный ресторан и никто не должен услышать.',
    en: 'Whisper your plan for the next hour as if we’re in a crowded restaurant and nobody else can hear.',
  },
  {
    tagRu: 'Быстрый фант · Сюжет',
    tagEn: 'Quick Dare · Story',
    ru: 'Включи песню, под которую хочется медленно потанцевать прямо на кухне, — и действительно потанцуйте 1 минуту.',
    en: 'Pick one song that makes you want to slow-dance right in the kitchen — and actually dance for 1 minute.',
  },
  {
    tagRu: 'Быстрый фант · Тепло',
    tagEn: 'Quick Dare · Warm',
    ru: '2 минуты массажа плеч и шеи без единого слова про работу, новости и список покупок.',
    en: '2-minute shoulder and neck massage with zero mention of work, news, or the grocery list.',
  },
  {
    tagRu: 'Быстрый фант · Игра',
    tagEn: 'Quick Dare · Playful',
    ru: 'Опиши ваше идеальное свидание в 3 словах — а партнёр должен угадать, где оно происходит.',
    en: 'Describe your dream date night in 3 words — your partner has to guess the setting.',
  },
  {
    tagRu: 'Быстрый фант · Искра',
    tagEn: 'Quick Dare · Spark',
    ru: 'Поцелуй партнёра в место, куда давно не целовал(а): запястье, ключица или уголок улыбки.',
    en: 'Kiss your partner somewhere you haven’t in a while: wrist, collarbone, or the corner of their smile.',
  },
  {
    tagRu: 'Быстрый фант · Честно',
    tagEn: 'Quick Dare · Honest',
    ru: 'Признайся в одном маленьком желании на этот месяц, которое ты всё откладывал(а) предложить.',
    en: 'Confess one small wish for this month that you’ve been putting off suggesting.',
  },
  {
    tagRu: 'Быстрый фант · Без экранов',
    tagEn: 'Quick Dare · Screen-free',
    ru: 'Оба откладывают телефоны в другую комнату на 15 минут. Первое, что вы делаете — обнимаетесь ровно 30 секунд.',
    en: 'Both phones go in another room for 15 minutes. Step one: a full 30-second hug without rushing.',
  },
];

export default function AviasalesViralPage() {
  const geo = useVariantGeo();
  const isRu = geo.lang === 'ru';

  const [tab, setTab] = useState<TabId>('hint');
  const [scenarioId, setScenarioId] = useState<ScenarioId>('tonight');
  const [variantIdx, setVariantIdx] = useState(0);
  const [partnerName, setPartnerName] = useState('');
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);

  const [groceryTalks, setGroceryTalks] = useState(6);
  const [silentEpisodes, setSilentEpisodes] = useState(8);
  const [daysSpontaneous, setDaysSpontaneous] = useState(21);

  const [dareIdx, setDareIdx] = useState(0);
  const [hintPng, setHintPng] = useState('');
  const [sparkPng, setSparkPng] = useState('');

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const hint = scenario.options[variantIdx % scenario.options.length];

  const sparkCalc = useMemo(() => {
    const routineScore = Math.min(
      95,
      Math.max(8, Math.round(groceryTalks * 3.8 + silentEpisodes * 2.4 + daysSpontaneous * 0.72))
    );
    const romancePct = 100 - routineScore;
    let verdictRu = '';
    let verdictEn = '';
    let badgeRu = '';
    let badgeEn = '';

    if (romancePct <= 25) {
      badgeRu = 'КРИТИЧЕСКИЙ УРОВЕНЬ БЫТА';
      badgeEn = 'CRITICAL ROUTINE ALERT';
      verdictRu = romancePct + '% романтики и ' + routineScore + '% обсуждения скидок в Пятёрочке. Срочно лечить в YesYes.';
      verdictEn = romancePct + '% romance and ' + routineScore + '% debating grocery lists. Prescribing YesYes immediately.';
    } else if (romancePct <= 55) {
      badgeRu = 'ТУРБУЛЕНТНОСТЬ УЮТА';
      badgeEn = 'COZY AUTOPILOT';
      verdictRu = romancePct + '% искры и ' + routineScore + '% «что посмотрим за ужином?». Пора добавить один неожиданный вечер.';
      verdictEn = romancePct + '% spark and ' + routineScore + '% “what should we watch?”. Time to schedule one unexpected night.';
    } else {
      badgeRu = 'ПОЛЁТ ОТЛИЧНЫЙ';
      badgeEn = 'HIGH-ALTITUDE SPARK';
      verdictRu = romancePct + '% романтики и всего ' + routineScore + '% бытовухи! Закрепляйте результат новым уровнем в YesYes.';
      verdictEn = romancePct + '% romance and only ' + routineScore + '% routine! Lock in the streak with a fresh YesYes deck.';
    }
    return { romancePct, routineScore, verdictRu, verdictEn, badgeRu, badgeEn };
  }, [groceryTalks, silentEpisodes, daysSpontaneous]);

  useEffect(() => {
    const nameLine = partnerName.trim()
      ? isRu
        ? 'Для: ' + partnerName.trim()
        : 'For: ' + partnerName.trim()
      : isRu
      ? 'Секретное приглашение на вечер'
      : 'Secret evening invite';

    const url = renderStoryCardDataUrl({
      eyebrow: isRu ? hint.badgeRu : hint.badgeEn,
      title: isRu ? hint.titleRu : hint.titleEn,
      subtitle: isRu ? hint.bodyRu : hint.bodyEn,
      namesLine: nameLine,
      badgeText: isRu ? 'НИКАКИХ НЕЛОВКИХ ОТКАЗОВ' : 'ZERO AWKWARD REJECTIONS',
      metricLabel: isRu ? 'СЦЕНАРИЙ' : 'SCENARIO',
      metricValue: isRu ? '1 НАМЁК' : '1 HINT',
      tags: isRu ? ['Тайный опрос', '2 телефона', '18+'] : ['Secret Survey', '2 Phones', '18+'],
      footerNote: isRu ? 'Открой наш вечер без регистрации:' : 'Open our night with zero signup:',
      palette: 'aviasales',
    });
    setHintPng(url);
  }, [hint, partnerName, isRu]);

  useEffect(() => {
    const url = renderStoryCardDataUrl({
      eyebrow: isRu ? sparkCalc.badgeRu : sparkCalc.badgeEn,
      title: isRu
        ? sparkCalc.romancePct + '% романтики · ' + sparkCalc.routineScore + '% быта'
        : sparkCalc.romancePct + '% romance · ' + sparkCalc.routineScore + '% routine',
      subtitle: isRu ? sparkCalc.verdictRu : sparkCalc.verdictEn,
      namesLine: isRu ? 'Калькулятор скуки в паре' : 'Couple Spark Meter',
      badgeText: isRu ? 'ДИАГНОЗ: НУЖЕН ВЕЧЕР ВДВОЁМ' : 'RX: ONE UNPLUGGED NIGHT',
      metricLabel: isRu ? 'УРОВЕНЬ ИСКРЫ' : 'SPARK INDEX',
      metricValue: sparkCalc.romancePct + '%',
      tags: isRu
        ? ['Магазин: ' + groceryTalks + '/нед', 'Сериал: ' + silentEpisodes + ' сер.', 'Пауза: ' + daysSpontaneous + ' дн.']
        : ['Groceries: ' + groceryTalks + '/wk', 'TV: ' + silentEpisodes + ' eps', 'Gap: ' + daysSpontaneous + 'd'],
      footerNote: isRu ? 'Проверь свою пару за 15 секунд:' : 'Test your couple in 15 seconds:',
      palette: 'aviasales',
    });
    setSparkPng(url);
  }, [sparkCalc, groceryTalks, silentEpisodes, daysSpontaneous, isRu]);

  function copyText(text: string, label: string) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedMsg(label);
    setTimeout(() => setCopiedMsg(null), 2200);
  }

  function downloadPng(dataUrl: string, filename: string) {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    a.click();
  }

  const dare = CHEEKY_DARES[dareIdx];

  return (
    <div className="m-page is-aviasales">
      <VariantTopBar geo={geo} theme="noir" current="aviasales" />

      <main className="m-container">
        <section className="m-hero">
          <span className="m-eyebrow">
            {isRu ? 'Виральный PR-инструмент · Стиль Aviasales' : 'Viral PR Tool · Cheeky Aviasales Style'}
          </span>
          <h1>
            {isRu
              ? 'Генератор намёков, мемов и калькулятор скуки'
              : 'Subtle Hint, Spark Meter & Cheeky Dare Studio'}
          </h1>
          <p>
            {isRu
              ? 'Инструмент, который пары реально пересылают друг другу в Telegram и постят в Stories — с нативной ссылкой на YesYes.'
              : 'Shareable tools couples actually text each other and post to Stories — carrying YesYes organically.'}
          </p>
        </section>

        <div className="w2-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'hint'}
            className={'w2-tab' + (tab === 'hint' ? ' is-on' : '')}
            onClick={() => setTab('hint')}
          >
            {isRu ? '✈️ Генератор намёков' : '✈️ Subtle Hint'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'spark'}
            className={'w2-tab' + (tab === 'spark' ? ' is-on' : '')}
            onClick={() => setTab('spark')}
          >
            {isRu ? '🔥 Калькулятор скуки' : '🔥 Spark Meter'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'dare'}
            className={'w2-tab' + (tab === 'dare' ? ' is-on' : '')}
            onClick={() => setTab('dare')}
          >
            {isRu ? '🎲 Фант-мем дня' : '🎲 Cheeky Dare'}
          </button>
        </div>

        {tab === 'hint' && (
          <section className="m-card">
            <div className="w2-two-col">
              <div>
                <label className="m-label">
                  {isRu ? '1. Выбери ситуацию' : '1. Pick the scenario'}
                </label>
                <div className="m-pills" style={{ justifyContent: 'flex-start' }}>
                  {SCENARIOS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={'m-pill' + (scenarioId === s.id ? ' is-on' : '')}
                      onClick={() => {
                        setScenarioId(s.id);
                        setVariantIdx(0);
                      }}
                    >
                      {isRu ? s.labelRu : s.labelEn}
                    </button>
                  ))}
                </div>

                <label className="m-label" htmlFor="avia-partner">
                  {isRu ? '2. Имя партнёра (необязательно)' : '2. Partner name (optional)'}
                </label>
                <input
                  id="avia-partner"
                  className="m-input"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  placeholder={isRu ? 'Например: Вика или Саша' : 'e.g. Alex or Maya'}
                />

                <div className="w2-copy-box">
                  <p className="w2-copy-quote">{isRu ? hint.titleRu : hint.titleEn}</p>
                  <p className="w2-copy-sub">{isRu ? hint.bodyRu : hint.bodyEn}</p>
                </div>

                <div className="w2-actions">
                  <button
                    type="button"
                    className="m-btn w2-btn-avia"
                    onClick={() => downloadPng(hintPng, 'yesyes-hint-' + scenarioId + '.png')}
                  >
                    {isRu ? 'Скачать PNG 1080×1920' : 'Download 1080×1920 PNG'}
                  </button>
                  <button
                    type="button"
                    className="m-btn m-btn-ghost"
                    onClick={() =>
                      copyText(
                        isRu ? hint.tgRu : hint.tgEn,
                        isRu ? 'Текст для Telegram скопирован!' : 'Telegram text copied!'
                      )
                    }
                  >
                    {isRu ? 'Скопировать для Telegram' : 'Copy for Telegram'}
                  </button>
                  <button
                    type="button"
                    className="m-btn m-btn-ghost"
                    onClick={() => setVariantIdx((v) => v + 1)}
                  >
                    {isRu ? '↻ Ещё вариант' : '↻ Another punchline'}
                  </button>
                </div>

                {copiedMsg && (
                  <p style={{ color: '#4ade80', fontSize: 13, marginTop: 10 }}>{copiedMsg}</p>
                )}
              </div>

              <div className="w2-story-box">
                <div className="w2-story-frame">
                  {hintPng && (
                    <img
                      src={hintPng}
                      alt={isRu ? 'Превью открытки Stories 1080x1920' : 'Stories card preview 1080x1920'}
                    />
                  )}
                </div>
                <span style={{ fontSize: 12, color: '#a9b4d0' }}>
                  {isRu ? 'Живой рендер HTML5 Canvas · 1080×1920' : 'Live HTML5 Canvas render · 1080×1920'}
                </span>
              </div>
            </div>
          </section>
        )}

        {tab === 'spark' && (
          <section className="m-card">
            <div className="w2-two-col">
              <div>
                <div className="w2-slider-row">
                  <div className="w2-slider-head">
                    <span>
                      {isRu
                        ? 'Сколько раз за неделю обсуждали, что купить в магазине?'
                        : 'Grocery-list debates per week?'}
                    </span>
                    <strong>{groceryTalks}</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={14}
                    value={groceryTalks}
                    onChange={(e) => setGroceryTalks(Number(e.target.value))}
                    className="w2-range"
                    aria-label="Grocery debates"
                  />
                </div>

                <div className="w2-slider-row">
                  <div className="w2-slider-head">
                    <span>
                      {isRu
                        ? 'Сколько серий сериала смотрите молча за неделю?'
                        : 'TV episodes watched in silence per week?'}
                    </span>
                    <strong>{silentEpisodes}</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={silentEpisodes}
                    onChange={(e) => setSilentEpisodes(Number(e.target.value))}
                    className="w2-range"
                    aria-label="Silent TV episodes"
                  />
                </div>

                <div className="w2-slider-row">
                  <div className="w2-slider-head">
                    <span>
                      {isRu
                        ? 'Сколько дней назад делали что-то неожиданное?'
                        : 'Days since your last spontaneous evening?'}
                    </span>
                    <strong>{daysSpontaneous}</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    value={daysSpontaneous}
                    onChange={(e) => setDaysSpontaneous(Number(e.target.value))}
                    className="w2-range"
                    aria-label="Days since spontaneous"
                  />
                </div>

                <div className="w2-meter-bar" aria-hidden="true">
                  <div className="w2-meter-rom" style={{ width: sparkCalc.romancePct + '%' }} />
                  <div className="w2-meter-rut" style={{ width: sparkCalc.routineScore + '%' }} />
                </div>

                <div className="w2-copy-box">
                  <p className="w2-copy-quote">
                    {isRu ? sparkCalc.verdictRu : sparkCalc.verdictEn}
                  </p>
                  <p className="w2-copy-sub">
                    {isRu
                      ? 'Идеально для Reels/Stories: пары делятся процентом и спорят в комментариях.'
                      : 'Built for Stories & TikTok: couples share their score and tag their partner.'}
                  </p>
                </div>

                <div className="w2-actions">
                  <button
                    type="button"
                    className="m-btn w2-btn-avia"
                    onClick={() => downloadPng(sparkPng, 'yesyes-spark-meter.png')}
                  >
                    {isRu ? 'Скачать вердикт PNG' : 'Download Verdict PNG'}
                  </button>
                  <button
                    type="button"
                    className="m-btn m-btn-ghost"
                    onClick={() =>
                      copyText(
                        (isRu ? sparkCalc.verdictRu : sparkCalc.verdictEn) + ' → yesyesgame.app',
                        isRu ? 'Вердикт скопирован!' : 'Verdict copied!'
                      )
                    }
                  >
                    {isRu ? 'Скопировать вердикт' : 'Copy verdict'}
                  </button>
                </div>

                {copiedMsg && (
                  <p style={{ color: '#4ade80', fontSize: 13, marginTop: 10 }}>{copiedMsg}</p>
                )}
              </div>

              <div className="w2-story-box">
                <div className="w2-story-frame">
                  {sparkPng && (
                    <img
                      src={sparkPng}
                      alt={isRu ? 'Превью вердикта Stories' : 'Verdict Stories preview'}
                    />
                  )}
                </div>
                <span style={{ fontSize: 12, color: '#a9b4d0' }}>
                  {isRu ? 'Готово для Instagram / Telegram Stories' : 'Ready for Instagram & Telegram Stories'}
                </span>
              </div>
            </div>
          </section>
        )}

        {tab === 'dare' && (
          <section className="m-card">
            <div className="w2-dare-stage">
              <span className="w2-dare-tag">{isRu ? dare.tagRu : dare.tagEn}</span>
              <p className="w2-dare-text">{isRu ? dare.ru : dare.en}</p>
              <p style={{ fontSize: 13, color: '#a9b4d0', margin: 0 }}>
                {isRu
                  ? 'Карточка ' + (dareIdx + 1) + ' из ' + CHEEKY_DARES.length + ' · Безопасно для Stories и пересылки'
                  : 'Card ' + (dareIdx + 1) + ' of ' + CHEEKY_DARES.length + ' · Safe for Stories & DMs'}
              </p>
            </div>

            <div className="w2-actions" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                className="m-btn w2-btn-avia"
                onClick={() => setDareIdx((i) => (i + 1) % CHEEKY_DARES.length)}
              >
                {isRu ? '🎲 Другой фант-мем' : '🎲 Shuffle another dare'}
              </button>
              <button
                type="button"
                className="m-btn m-btn-ghost"
                onClick={() =>
                  copyText(
                    (isRu ? dare.ru : dare.en) + ' — YesYes (yesyesgame.app)',
                    isRu ? 'Фант скопирован!' : 'Dare copied!'
                  )
                }
              >
                {isRu ? 'Скопировать текст' : 'Copy text'}
              </button>
              <a href={gameHref(geo.lang, 'room')} className="m-btn m-btn-primary">
                {isRu ? 'Открыть полную игру (340 карт) →' : 'Play full 340-card game →'}
              </a>
            </div>
            {copiedMsg && (
              <p style={{ color: '#4ade80', fontSize: 13, textAlign: 'center', marginTop: 10 }}>
                {copiedMsg}
              </p>
            )}
          </section>
        )}
      </main>

      <GeoVpnTester geo={geo} />
    </div>
  );
}
