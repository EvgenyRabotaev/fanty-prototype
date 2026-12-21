import classicDeck from '../../data/deck.json';

export type HeatLevel = 'warmup' | 'flirt' | 'spark' | 'hot';

export interface V2Card {
  id: string;
  level: HeatLevel;
  category: string;
  who: 'one' | 'both';
  text: string;
  timerSec?: number;
  source: 'v2' | 'classic';
}

export interface HeatMeta {
  id: HeatLevel;
  index: number;
  name: string;
  short: string;
  subtitle: string;
  emoji: string;
  accent: string;
  accentSoft: string;
  points: number;
}

export const HEAT_LEVELS: HeatMeta[] = [
  {
    id: 'warmup',
    index: 0,
    name: 'Разогрев',
    short: 'Разогрев',
    subtitle: 'Взгляды, близость, честные разговоры и первые касания',
    emoji: '🕯️',
    accent: '#f0b6a3',
    accentSoft: 'rgba(240, 182, 163, 0.16)',
    points: 10,
  },
  {
    id: 'flirt',
    index: 1,
    name: 'Флирт',
    short: 'Флирт',
    subtitle: 'Медленные поцелуи, шёпот, дразнящие паузы и игра',
    emoji: '🥂',
    accent: '#ff7b9c',
    accentSoft: 'rgba(255, 123, 156, 0.16)',
    points: 15,
  },
  {
    id: 'spark',
    index: 2,
    name: 'Искра',
    short: 'Искра',
    subtitle: 'Чувственные ощущения, повязка на глаза и глубже в контакт',
    emoji: '✨',
    accent: '#e84776',
    accentSoft: 'rgba(232, 71, 118, 0.18)',
    points: 20,
  },
  {
    id: 'hot',
    index: 3,
    name: 'Жарко',
    short: 'Жарко 18+',
    subtitle: 'Смелые фантазии, ведущая роль и полное доверие',
    emoji: '🔥',
    accent: '#d92659',
    accentSoft: 'rgba(217, 38, 89, 0.22)',
    points: 30,
  },
];

export const HEAT_MAP: Record<HeatLevel, HeatMeta> = {
  warmup: HEAT_LEVELS[0],
  flirt: HEAT_LEVELS[1],
  spark: HEAT_LEVELS[2],
  hot: HEAT_LEVELS[3],
};

export const CATEGORY_ICON: Record<string, string> = {
  разговор: '💬',
  взгляд: '👁️',
  прикосновение: '🤍',
  игра: '🎲',
  флирт: '✨',
  воспоминание: '🌙',
  поцелуи: '💋',
  шёпот: '🌬️',
  массаж: '🫧',
  ощущения: '🪶',
  танец: '💃',
  ролевая: '🎭',
  приказы: '🗝️',
  фантазия: '🔥',
  места: '📍',
  фото: '📸',
  опыт: '⚡',
};

// 100 brand-new curated Russian cards for v2 (25 per level)
export const V2_NEW_CARDS: V2Card[] = [
  // ======================== WARMUP (25) ========================
  {
    id: 'v2-w01',
    level: 'warmup',
    category: 'взгляд',
    who: 'both',
    timerSec: 60,
    source: 'v2',
    text: 'Сядьте напротив друг друга и ровно минуту смотрите в глаза без единого слова. Если кто-то улыбнётся — не отводите взгляд.',
  },
  {
    id: 'v2-w02',
    level: 'warmup',
    category: 'разговор',
    who: 'one',
    source: 'v2',
    text: 'Назови {partner} один момент за последний месяц, когда ты особенно сильно почувствовал(а), что рядом — именно твой человек.',
  },
  {
    id: 'v2-w03',
    level: 'warmup',
    category: 'прикосновение',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Возьми ладони {partner} в свои и минуту медленно разминай каждый палец и центр ладони, наблюдая за реакцией.',
  },
  {
    id: 'v2-w04',
    level: 'warmup',
    category: 'воспоминание',
    who: 'both',
    source: 'v2',
    text: 'Вспомните первую деталь, которая зацепила вас друг в друге при знакомстве — голос, жест, запах или случайная фраза.',
  },
  {
    id: 'v2-w05',
    level: 'warmup',
    category: 'танец',
    who: 'both',
    timerSec: 90,
    source: 'v2',
    text: 'Включите один спокойный трек и полторы минуты танцуйте очень близко, почти не двигаясь с места — просто в такт дыханию.',
  },
  {
    id: 'v2-w06',
    level: 'warmup',
    category: 'разговор',
    who: 'one',
    source: 'v2',
    text: 'Опиши вслух идеальное утро вдвоём через год: где вы просыпаетесь, что за окном и с чего начинается день.',
  },
  {
    id: 'v2-w07',
    level: 'warmup',
    category: 'прикосновение',
    who: 'both',
    timerSec: 45,
    source: 'v2',
    text: 'Обнимитесь крепко и 45 секунд просто дышите синхронно, прижавшись виском к виску. Никаких шуток — только тепло.',
  },
  {
    id: 'v2-w08',
    level: 'warmup',
    category: 'игра',
    who: 'one',
    source: 'v2',
    text: 'Скажи {partner} три комплимента подряд: один про внешность, один про характер и один — про то, как рядом с ним(ней) ощущается твоё тело.',
  },
  {
    id: 'v2-w09',
    level: 'warmup',
    category: 'массаж',
    who: 'one',
    timerSec: 120,
    source: 'v2',
    text: 'Две минуты неспешно массируй {partner} плечи и основание шеи. Пусть {partner} подсказывает одним словом: «сильнее», «мягче» или «здесь».',
  },
  {
    id: 'v2-w10',
    level: 'warmup',
    category: 'разговор',
    who: 'both',
    source: 'v2',
    text: 'Назовите по одной маленькой привычке друг друга, которая со стороны кажется мелочью, а на самом деле тайно умиляет.',
  },
  {
    id: 'v2-w11',
    level: 'warmup',
    category: 'ощущения',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Попроси {partner} закрыть глаза. Минуту мягко проводи подушечками пальцев по волосам, вискам и линии подбородка.',
  },
  {
    id: 'v2-w12',
    level: 'warmup',
    category: 'игра',
    who: 'both',
    timerSec: 60,
    source: 'v2',
    text: 'Придумайте ваш личный тайный жест на этот вечер — знак, который означает «мне сейчас очень хорошо с тобой».',
  },
  {
    id: 'v2-w13',
    level: 'warmup',
    category: 'разговор',
    who: 'one',
    source: 'v2',
    text: 'Расскажи {partner}, в какой одежде (или без чего-то привычного) он(а) кажется тебе особенно притягательным(ой).',
  },
  {
    id: 'v2-w14',
    level: 'warmup',
    category: 'прикосновение',
    who: 'one',
    timerSec: 45,
    source: 'v2',
    text: 'Кончиками пальцев медленно обведи контур лица {partner} — брови, скулы, губы — так, будто рисуешь портрет в темноте.',
  },
  {
    id: 'v2-w15',
    level: 'warmup',
    category: 'воспоминание',
    who: 'one',
    source: 'v2',
    text: 'Вспомни самый тёплый поцелуй между вами и опиши его так подробно, чтобы {partner} снова почувствовал(а) тот момент.',
  },
  {
    id: 'v2-w16',
    level: 'warmup',
    category: 'шёпот',
    who: 'one',
    source: 'v2',
    text: 'Наклонись к самому уху {partner} и тихо скажи фразу, которую приятно услышать именно сегодня вечером.',
  },
  {
    id: 'v2-w17',
    level: 'warmup',
    category: 'игра',
    who: 'both',
    timerSec: 60,
    source: 'v2',
    text: 'Дотроньтесь лбами друг к другу и минуту делитесь короткими желаниями на ближайшую неделю — по очереди, по одному предложению.',
  },
  {
    id: 'v2-w18',
    level: 'warmup',
    category: 'прикосновение',
    who: 'one',
    timerSec: 90,
    source: 'v2',
    text: 'Положи голову {partner} себе на колени и полторы минуты просто гладь по голове, пока {partner} полностью расслабится.',
  },
  {
    id: 'v2-w19',
    level: 'warmup',
    category: 'разговор',
    who: 'one',
    source: 'v2',
    text: 'Признайся {partner}, чего тебе хочется от этого вечера больше всего: нежности, азарта, смеха или полной потери счета времени?',
  },
  {
    id: 'v2-w20',
    level: 'warmup',
    category: 'поцелуи',
    who: 'one',
    source: 'v2',
    text: 'Оставь три очень медленных, невесомых поцелуя: в лоб, в уголок губ и в запястье {partner}.',
  },
  {
    id: 'v2-w21',
    level: 'warmup',
    category: 'взгляд',
    who: 'one',
    timerSec: 30,
    source: 'v2',
    text: 'Тридцать секунд разглядывай {partner} так, словно вы встретились впервые на закрытой вечеринке и между вами сразу пробежала искра.',
  },
  {
    id: 'v2-w22',
    level: 'warmup',
    category: 'массаж',
    who: 'one',
    timerSec: 90,
    source: 'v2',
    text: 'Сделай {partner} расслабляющий массаж стоп или предплечий (на выбор {partner}) в течение полутора минут.',
  },
  {
    id: 'v2-w23',
    level: 'warmup',
    category: 'игра',
    who: 'both',
    source: 'v2',
    text: 'Назовите по одной песне, под которую вы бы хотели однажды провести идеальную ночь в отеле с видом на ночной город.',
  },
  {
    id: 'v2-w24',
    level: 'warmup',
    category: 'прикосновение',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Нарисуй пальцем на спине или ладони {partner} простое слово из 3–5 букв. Пусть {partner} угадает, что ты написал(а).',
  },
  {
    id: 'v2-w25',
    level: 'warmup',
    category: 'разговор',
    who: 'both',
    source: 'v2',
    text: 'Договоритесь о лёгком кодовом слове на вечер: оно означает «сделай чуть мягче или помедленнее» — без объяснений и пауз.',
  },

  // ======================== FLIRT (25) ========================
  {
    id: 'v2-f01',
    level: 'flirt',
    category: 'поцелуи',
    who: 'both',
    timerSec: 60,
    source: 'v2',
    text: 'Минуту целуйтесь так, будто вам нельзя прикасаться руками — только губы, дыхание и лёгкое касание плеч.',
  },
  {
    id: 'v2-f02',
    level: 'flirt',
    category: 'флирт',
    who: 'one',
    timerSec: 45,
    source: 'v2',
    text: 'Подойди к {partner} на расстояние выдоха и 45 секунд дразни — приближайся к губам почти вплотную, но не целуй до самого конца таймера.',
  },
  {
    id: 'v2-f03',
    level: 'flirt',
    category: 'шёпот',
    who: 'one',
    source: 'v2',
    text: 'Шёпотом расскажи {partner}, о каком прикосновении прямо сейчас думаешь — не делай его сразу, просто опиши словами.',
  },
  {
    id: 'v2-f04',
    level: 'flirt',
    category: 'поцелуи',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Минуту исследуй губами линию от мочки уха {partner} до ключицы, меняя темп от едва заметного до глубокого.',
  },
  {
    id: 'v2-f05',
    level: 'flirt',
    category: 'флирт',
    who: 'one',
    source: 'v2',
    text: 'Попроси {partner} выбрать одну вещь на тебе, которую ты снимешь прямо сейчас — медленно, глядя прямо в глаза.',
  },
  {
    id: 'v2-f06',
    level: 'flirt',
    category: 'игра',
    who: 'both',
    timerSec: 60,
    source: 'v2',
    text: 'Сыграйте в «перехват дыхания»: минуту по очереди делайте короткие поцелуи — каждый следующий должен быть на секунду дольше предыдущего.',
  },
  {
    id: 'v2-f07',
    level: 'flirt',
    category: 'прикосновение',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Проведи губами по внутренней стороне запястья и предплечья {partner}, не отпуская его(её) руку.',
  },
  {
    id: 'v2-f08',
    level: 'flirt',
    category: 'ролевая',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Представь, что вы незнакомцы в полутёмном баре. За минуту соблазни {partner} так, чтобы он(а) захотел(а) уехать с тобой прямо сейчас.',
  },
  {
    id: 'v2-f09',
    level: 'flirt',
    category: 'поцелуи',
    who: 'one',
    source: 'v2',
    text: 'Поцелуй {partner} три раза в три разных места, которые ты сам(а) выберешь — кроме губ. Одно место должно быть неожиданным.',
  },
  {
    id: 'v2-f10',
    level: 'flirt',
    category: 'танец',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Посади {partner} на стул или край дивана и минуту медленно двигайся рядом, касаясь только ладонями его(её) плеч и коленей.',
  },
  {
    id: 'v2-f11',
    level: 'flirt',
    category: 'флирт',
    who: 'one',
    source: 'v2',
    text: 'Спроси у {partner}: «Где тебя сейчас хочется, чтобы я поцеловал(а)?» — и выполни ответ максимально неторопливо.',
  },
  {
    id: 'v2-f12',
    level: 'flirt',
    category: 'ощущения',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Возьми кусочек льда или просто подуй прохладным воздухом на шею {partner}, а сразу следом согрей это место горячим поцелуем.',
  },
  {
    id: 'v2-f13',
    level: 'flirt',
    category: 'разговор',
    who: 'both',
    source: 'v2',
    text: 'Признайтесь друг другу, какая часть тела партнёра сводит вас с ума чаще всего — и сразу поцелуйте её.',
  },
  {
    id: 'v2-f14',
    level: 'flirt',
    category: 'массаж',
    who: 'one',
    timerSec: 90,
    source: 'v2',
    text: 'Полторы минуты массируй {partner} спину и поясницу — постепенно переходя от уверенных движений к едва ощутимым касаниям ногтями.',
  },
  {
    id: 'v2-f15',
    level: 'flirt',
    category: 'шёпот',
    who: 'one',
    timerSec: 30,
    source: 'v2',
    text: 'Тридцать секунд просто шепчи на ухо {partner} всё, что тебе в нём(ней) нравится прямо сейчас — пусть голос будет максимально тихим.',
  },
  {
    id: 'v2-f16',
    level: 'flirt',
    category: 'прикосновение',
    who: 'both',
    timerSec: 60,
    source: 'v2',
    text: 'Сядьте вплотную друг к другу. Минуту касайтесь только кончиками пальцев — от шеи до талии — как будто изучаете карту заново.',
  },
  {
    id: 'v2-f17',
    level: 'flirt',
    category: 'поцелуи',
    who: 'one',
    timerSec: 45,
    source: 'v2',
    text: 'Нежно прикуси нижнюю губу {partner}, выдержи секунду паузы и сразу перейди в глубокий, медленный поцелуй.',
  },
  {
    id: 'v2-f18',
    level: 'flirt',
    category: 'игра',
    who: 'one',
    source: 'v2',
    text: 'Загадай одно простое желание на следующие 2 минуты, а {partner} должен(на) исполнить его с закрытыми глазами.',
  },
  {
    id: 'v2-f19',
    level: 'flirt',
    category: 'фото',
    who: 'both',
    source: 'v2',
    text: 'Сделайте один красивый, атмосферный снимок только для вас двоих (без лица, если хотите — силуэт, руки, ключицы) и тут же спрячьте в скрытую папку.',
  },
  {
    id: 'v2-f20',
    level: 'flirt',
    category: 'флирт',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Забери у {partner} телефон на минуту, усади удобно и удели 100% внимания только его(её) шее, ключицам и ушам.',
  },
  {
    id: 'v2-f21',
    level: 'flirt',
    category: 'взгляд',
    who: 'one',
    timerSec: 45,
    source: 'v2',
    text: 'Целуй {partner}, не закрывая глаз, хотя бы первые 15 секунд — посмотрите, как сильно это меняет ощущение близости.',
  },
  {
    id: 'v2-f22',
    level: 'flirt',
    category: 'разговор',
    who: 'one',
    source: 'v2',
    text: 'Расскажи {partner} про один случайный момент днём, когда ты неожиданно поймал(а) себя на том, что хочешь его(её).',
  },
  {
    id: 'v2-f23',
    level: 'flirt',
    category: 'прикосновение',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Проведи ладонями по бёдрам и талии {partner}, притяни к себе и удерживай вплотную целую минуту, не отпуская.',
  },
  {
    id: 'v2-f24',
    level: 'flirt',
    category: 'поцелуи',
    who: 'both',
    timerSec: 90,
    source: 'v2',
    text: 'Включите таймер на полторы минуты: один из вас полностью пассивен и просто принимает поцелуи, второй ведёт всё сам.',
  },
  {
    id: 'v2-f25',
    level: 'flirt',
    category: 'флирт',
    who: 'one',
    source: 'v2',
    text: 'Назови {partner} одну вещь, которую ты хотел(а) бы, чтобы он(а) сделал(а) с тобой чуть позже сегодня вечером.',
  },

  // ======================== SPARK (25) ========================
  {
    id: 'v2-s01',
    level: 'spark',
    category: 'ощущения',
    who: 'one',
    timerSec: 120,
    source: 'v2',
    text: 'Завяжи {partner} глаза шарфом или попроси не открывать их. Две минуты чередуй прикосновения: губы, тёплое дыхание, кончики пальцев.',
  },
  {
    id: 'v2-s02',
    level: 'spark',
    category: 'массаж',
    who: 'one',
    timerSec: 180,
    source: 'v2',
    text: 'Три минуты чувственного массажа спины, поясницы и бёдер для {partner} — с маслом или кремом, не торопясь и с акцентом на дыхание.',
  },
  {
    id: 'v2-s03',
    level: 'spark',
    category: 'приказы',
    who: 'one',
    timerSec: 90,
    source: 'v2',
    text: 'На полторы минуты ты — режиссёр. Отдавай {partner} тихие, спокойные команды: куда повернуться, где коснуться, когда замедлиться.',
  },
  {
    id: 'v2-s04',
    level: 'spark',
    category: 'поцелуи',
    who: 'one',
    timerSec: 120,
    source: 'v2',
    text: 'Медленно спускайся поцелуями от шеи {partner} ниже — вдоль ключиц, груди и линии живота, задерживаясь там, где дыхание сбивается.',
  },
  {
    id: 'v2-s05',
    level: 'spark',
    category: 'игра',
    who: 'both',
    timerSec: 120,
    source: 'v2',
    text: 'Правило двух минут: руки {partner} лежат за головой и не двигаются. Ты делаешь всё, чтобы у него(неё) перехватило дыхание.',
  },
  {
    id: 'v2-s06',
    level: 'spark',
    category: 'шёпот',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Пока вы обнимаетесь, минуту описывай {partner} на ухо в подробностях, как ты будешь его(её) целовать и раздевать дальше.',
  },
  {
    id: 'v2-s07',
    level: 'spark',
    category: 'ощущения',
    who: 'one',
    timerSec: 90,
    source: 'v2',
    text: 'Возьми шёлковый шарф, ремень от халата или просто прядь волос и полторы минуты дразни кожу {partner} от шеи до живота.',
  },
  {
    id: 'v2-s08',
    level: 'spark',
    category: 'фантазия',
    who: 'both',
    source: 'v2',
    text: 'Расскажите друг другу по одному сценарию, который давно живёт в голове, но вы ещё не пробовали. Отвечайте: «да», «может» или «пока нет».',
  },
  {
    id: 'v2-s09',
    level: 'spark',
    category: 'прикосновение',
    who: 'one',
    timerSec: 90,
    source: 'v2',
    text: 'Помоги {partner} снять одну вещь — не руками в спешке, а медленно, касаясь губами каждого открывшегося сантиметра кожи.',
  },
  {
    id: 'v2-s10',
    level: 'spark',
    category: 'поцелуи',
    who: 'both',
    timerSec: 120,
    source: 'v2',
    text: 'Две минуты страстных поцелуев у стены — сменив привычную позу, прижавшись всем телом и не отрываясь друг от друга.',
  },
  {
    id: 'v2-s11',
    level: 'spark',
    category: 'ощущения',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Попроси {partner} лечь на живот. Минуту веди дорожку из мягких поцелуев и тёплого дыхания вдоль позвоночника от шеи до поясницы.',
  },
  {
    id: 'v2-s12',
    level: 'spark',
    category: 'ролевая',
    who: 'both',
    timerSec: 120,
    source: 'v2',
    text: 'Вы — пара, которая не виделась месяц и только что захлопнула дверь номера. Проживите первые две минуты этой встречи.',
  },
  {
    id: 'v2-s13',
    level: 'spark',
    category: 'игра',
    who: 'one',
    timerSec: 90,
    source: 'v2',
    text: 'Найди на теле {partner} новую чувствительную точку, о которой вы редко вспоминаете — ключицы, под коленями, бок, мочка уха — и проверь реакцию.',
  },
  {
    id: 'v2-s14',
    level: 'spark',
    category: 'приказы',
    who: 'one',
    source: 'v2',
    text: 'Усади {partner} так, как хочешь именно ты, и забери себе право на один долгий, глубокий поцелуй без права сопротивляться.',
  },
  {
    id: 'v2-s15',
    level: 'spark',
    category: 'ощущения',
    who: 'one',
    timerSec: 90,
    source: 'v2',
    text: 'Повязка на глазах у {partner}. Полторы минуты касайся его(её) только там, где {partner} меньше всего ждёт, делая паузы по 3–4 секунды.',
  },
  {
    id: 'v2-s16',
    level: 'spark',
    category: 'танец',
    who: 'one',
    timerSec: 90,
    source: 'v2',
    text: 'Приглушите свет, включите чувственный трек. Полторы минуты двигайся на коленях у {partner} или вплотную к нему(ней), не позволяя рукам перехватывать инициативу.',
  },
  {
    id: 'v2-s17',
    level: 'spark',
    category: 'разговор',
    who: 'one',
    source: 'v2',
    text: 'Скажи {partner} прямо, глядя в глаза: что из того, что он(а) делает в постели, заводит тебя быстрее всего?',
  },
  {
    id: 'v2-s18',
    level: 'spark',
    category: 'поцелуи',
    who: 'one',
    timerSec: 90,
    source: 'v2',
    text: 'Полторы минуты целуй внутреннюю сторону бёдер и линию талии {partner} — дразня и не переходя границу до конца таймера.',
  },
  {
    id: 'v2-s19',
    level: 'spark',
    category: 'массаж',
    who: 'one',
    timerSec: 120,
    source: 'v2',
    text: 'Две минуты медленно разогревай ладонями грудь, живот и бока {partner}, слушая, как меняется его(её) дыхание.',
  },
  {
    id: 'v2-s20',
    level: 'spark',
    category: 'игра',
    who: 'both',
    timerSec: 90,
    source: 'v2',
    text: 'Замрите в одном положении вплотную друг к другу. Полторы минуты можно шептать, целовать и дышать на кожу, но нельзя менять позу.',
  },
  {
    id: 'v2-s21',
    level: 'spark',
    category: 'места',
    who: 'both',
    timerSec: 90,
    source: 'v2',
    text: 'Переместитесь в другую точку квартиры (кухня, коридор, кресло) и проведите там следующие полторы минуты в страстных объятиях.',
  },
  {
    id: 'v2-s22',
    level: 'spark',
    category: 'шёпот',
    who: 'one',
    source: 'v2',
    text: 'Попроси {partner} закрыть глаза и тихо назови три слова, которые описывают, как сильно ты хочешь его(её) прямо сейчас.',
  },
  {
    id: 'v2-s23',
    level: 'spark',
    category: 'прикосновение',
    who: 'one',
    timerSec: 60,
    source: 'v2',
    text: 'Мягко возьми {partner} за запястья, подними руки вверх и минуту целуй шею и губы, удерживая ритм.',
  },
  {
    id: 'v2-s24',
    level: 'spark',
    category: 'опыт',
    who: 'both',
    source: 'v2',
    text: 'Уберите верхний свет полностью — оставьте только лампу, свечу или экран телефона. Следующие две карточки сыграйте в полумраке.',
  },
  {
    id: 'v2-s25',
    level: 'spark',
    category: 'фантазия',
    who: 'one',
    source: 'v2',
    text: 'Загадай для {partner} роль на ближайшие 5 минут — «строгий босс», «терпеливый искуситель» или «загадочный незнакомец» — и войдите в образ.',
  },

  // ======================== HOT (25) ========================
  {
    id: 'v2-h01',
    level: 'hot',
    category: 'приказы',
    who: 'one',
    timerSec: 180,
    source: 'v2',
    text: 'Три минуты полного контроля: ты решаешь, как лежит {partner}, куда ты прикасаешься и в каком темпе. Стоп-слово всегда в силе.',
  },
  {
    id: 'v2-h02',
    level: 'hot',
    category: 'ощущения',
    who: 'one',
    timerSec: 180,
    source: 'v2',
    text: 'У {partner} завязаны глаза, руки на кровати. Три минуты ты дразнишь всё тело губами и ладонями, оттягивая кульминацию и слушая его(её) голос.',
  },
  {
    id: 'v2-h03',
    level: 'hot',
    category: 'фантазия',
    who: 'one',
    source: 'v2',
    text: 'Опиши {partner} вслух свою самую смелую сцену с его(её) участием — медленно, низким голосом — и сразу начните воплощать первую часть.',
  },
  {
    id: 'v2-h04',
    level: 'hot',
    category: 'прикосновение',
    who: 'one',
    timerSec: 180,
    source: 'v2',
    text: 'Три минуты посвяти удовольствию только {partner} — так, как он(а) любит больше всего, спрашивая шёпотом «быстрее или глубже?».',
  },
  {
    id: 'v2-h05',
    level: 'hot',
    category: 'ролевая',
    who: 'both',
    timerSec: 180,
    source: 'v2',
    text: 'Сцена «поздний визит»: один остаётся в комнате и ждёт, второй заходит и берёт инициативу без лишних слов. На всё — три минуты, потом меняйтесь или продолжайте.',
  },
  {
    id: 'v2-h06',
    level: 'hot',
    category: 'игра',
    who: 'one',
    timerSec: 120,
    source: 'v2',
    text: 'Игра на выдержку: две минуты ты ласкаешь {partner} максимально чувственно, а ему(ей) нельзя тебя касаться, пока не прозвучит сигнал таймера.',
  },
  {
    id: 'v2-h07',
    level: 'hot',
    category: 'приказы',
    who: 'one',
    source: 'v2',
    text: 'Попроси {partner} выполнить три твоих коротких желания подряд — одно нежное, одно дразнящее и одно по-настоящему смелое.',
  },
  {
    id: 'v2-h08',
    level: 'hot',
    category: 'опыт',
    who: 'both',
    timerSec: 120,
    source: 'v2',
    text: 'Встаньте перед зеркалом: две минуты ласкайте и целуйте друг друга, не отводя глаз от вашего отражения.',
  },
  {
    id: 'v2-h09',
    level: 'hot',
    category: 'шёпот',
    who: 'one',
    timerSec: 90,
    source: 'v2',
    text: 'Попроси {partner} направлять твои руки голосом — пусть говорит вслух всё, чего хочет в ближайшие полторы минуты, без стеснения.',
  },
  {
    id: 'v2-h10',
    level: 'hot',
    category: 'ощущения',
    who: 'one',
    timerSec: 120,
    source: 'v2',
    text: 'Мягко свяжи запястья {partner} шарфом или поясом от халата (комфортно, с лёгким узлом) и две минуты целуй и дразни так, как давно хотел(а).',
  },
  {
    id: 'v2-h11',
    level: 'hot',
    category: 'места',
    who: 'both',
    source: 'v2',
    text: 'Отложите кровать на потом: выберите необычное место в комнате и начните там сцену, которую давно хотелось попробовать.',
  },
  {
    id: 'v2-h12',
    level: 'hot',
    category: 'фантазия',
    who: 'both',
    timerSec: 180,
    source: 'v2',
    text: 'Поменяйтесь привычными ролями: тот, кто обычно мягче, на три минуты становится ведущим и диктует темп.',
  },
  {
    id: 'v2-h13',
    level: 'hot',
    category: 'поцелуи',
    who: 'one',
    timerSec: 120,
    source: 'v2',
    text: 'Оставь на теле {partner} маршрут из поцелуев, в котором каждая новая точка жарче предыдущей — без спешки, две полные минуты.',
  },
  {
    id: 'v2-h14',
    level: 'hot',
    category: 'игра',
    who: 'one',
    timerSec: 120,
    source: 'v2',
    text: 'Две минуты полного молчания: общайтесь только телом, дыханием и давлением рук — никаких слов, только ощущения.',
  },
  {
    id: 'v2-h15',
    level: 'hot',
    category: 'массаж',
    who: 'one',
    timerSec: 180,
    source: 'v2',
    text: 'Чувственный массаж всего тела для {partner} (3 минуты): начни с плеч, плавно перейди к бёдрам и самым чувствительным зонам.',
  },
  {
    id: 'v2-h16',
    level: 'hot',
    category: 'приказы',
    who: 'one',
    timerSec: 120,
    source: 'v2',
    text: 'Скажи {partner} одно слово-команду: «медленнее», «ближе», «ниже» или «замри» — и управляй темпом следующие две минуты.',
  },
  {
    id: 'v2-h17',
    level: 'hot',
    category: 'опыт',
    who: 'both',
    source: 'v2',
    text: 'Выберите позу, в которой вы давно не были (или ни разу не пробовали), и позвольте себе забыть про таймер.',
  },
  {
    id: 'v2-h18',
    level: 'hot',
    category: 'ощущения',
    who: 'one',
    timerSec: 120,
    source: 'v2',
    text: 'Контраст температур: капля тёплого масла или горячего дыхания сразу после прохладного прикосновения на шее, животе и бёдрах {partner}.',
  },
  {
    id: 'v2-h19',
    level: 'hot',
    category: 'ролевая',
    who: 'one',
    timerSec: 120,
    source: 'v2',
    text: 'Разыграй сцену «ты должен(на) меня уговорить»: {partner} пытается соблазнить тебя за две минуты, а ты поддаёшься только тогда, когда реально не сможешь устоять.',
  },
  {
    id: 'v2-h20',
    level: 'hot',
    category: 'фантазия',
    who: 'one',
    source: 'v2',
    text: 'Попроси {partner} закрыть глаза и покажи без слов, какое прикосновение ты хочешь прямо сейчас, ведя его(её) руку сам(а).',
  },
  {
    id: 'v2-h21',
    level: 'hot',
    category: 'игра',
    who: 'both',
    timerSec: 180,
    source: 'v2',
    text: 'Правило «стоп-кадр»: три минуты близости, в течение которых каждый может дважды сказать «замри» на 10 секунд, чтобы просто прочувствовать момент.',
  },
  {
    id: 'v2-h22',
    level: 'hot',
    category: 'шёпот',
    who: 'one',
    source: 'v2',
    text: 'Шепчи {partner} на ухо всё, что чувствуешь прямо сейчас, пока ваши тела вплотную — без фильтров и пауз.',
  },
  {
    id: 'v2-h23',
    level: 'hot',
    category: 'прикосновение',
    who: 'one',
    timerSec: 150,
    source: 'v2',
    text: 'Попроси {partner} полностью отдать контроль: 2,5 минуты ты не торопишься и доводишь напряжение до предела, меняя нежность и напор.',
  },
  {
    id: 'v2-h24',
    level: 'hot',
    category: 'опыт',
    who: 'both',
    source: 'v2',
    text: 'Отложите телефон в сторону на 10 минут (или до финала): сейчас ваш ход — сделайте то, к чему вёл весь этот вечер.',
  },
  {
    id: 'v2-h25',
    level: 'hot',
    category: 'фантазия',
    who: 'both',
    source: 'v2',
    text: 'Финальный фант: каждый загадывает одно последнее желание на эту ночь — и вы исполняете оба по очереди.',
  },
];

const LEVEL_MAP: Record<string, HeatLevel> = {
  nezhno: 'warmup',
  teplo: 'flirt',
  goryacho: 'spark',
  smelo: 'hot',
};

export const CLASSIC_CARDS: V2Card[] = (classicDeck.cards as any[]).map((c) => ({
  id: c.id,
  level: LEVEL_MAP[c.level] || 'warmup',
  category: c.category || 'игра',
  who: c.who === 'оба' ? 'both' : 'one',
  text: c.text_ru,
  timerSec: typeof c.timer_sec === 'number' && c.timer_sec > 0 ? c.timer_sec : undefined,
  source: 'classic',
}));

export const ALL_V2_CARDS: V2Card[] = [...V2_NEW_CARDS, ...CLASSIC_CARDS];

export function personalizeText(text: string, partnerName: string): string {
  const clean = partnerName.trim();
  if (text.includes('{partner}')) {
    return text.replace(/{partner}/g, clean || 'партнёра');
  }
  if (!clean) return text;
  return text
    .replace(/партнёра/g, clean)
    .replace(/партнёру/g, clean)
    .replace(/партнёром/g, clean)
    .replace(/партнёре/g, clean)
    .replace(/Партнёр/g, clean)
    .replace(/партнёр/g, clean);
}

export function buildEveningDeck(options: {
  selectedLevels: HeatLevel[];
  length: number;
  pack: 'all' | 'v2' | 'classic';
}): V2Card[] {
  const pool =
    options.pack === 'v2'
      ? V2_NEW_CARDS
      : options.pack === 'classic'
        ? CLASSIC_CARDS
        : ALL_V2_CARDS;

  const orderedLevels: HeatLevel[] = (['warmup', 'flirt', 'spark', 'hot'] as HeatLevel[]).filter(
    (lv) => options.selectedLevels.includes(lv)
  );
  const activeLevels = orderedLevels.length > 0 ? orderedLevels : (['warmup', 'flirt'] as HeatLevel[]);

  const byLevel: Record<HeatLevel, V2Card[]> = {
    warmup: [],
    flirt: [],
    spark: [],
    hot: [],
  };

  for (const c of pool) {
    if (activeLevels.includes(c.level)) {
      byLevel[c.level].push(c);
    }
  }

  // Shuffle each bucket (prioritizing v2 cards slightly in 'all' mode so users see fresh cards too)
  for (const lv of activeLevels) {
    const arr = byLevel[lv];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (options.pack === 'all') {
      // Interleave v2 and classic so both shine
      const v2Only = arr.filter((c) => c.source === 'v2');
      const clOnly = arr.filter((c) => c.source === 'classic');
      const mixed: V2Card[] = [];
      const maxLen = Math.max(v2Only.length, clOnly.length);
      for (let i = 0; i < maxLen; i++) {
        if (v2Only[i]) mixed.push(v2Only[i]);
        if (clOnly[i]) mixed.push(clOnly[i]);
      }
      byLevel[lv] = mixed;
    }
  }

  // Smooth heat escalation across the evening length
  const result: V2Card[] = [];
  const usedIds = new Set<string>();

  for (let i = 0; i < options.length; i++) {
    const progress = options.length === 1 ? 0 : i / (options.length - 1);
    const lvIdx = Math.min(
      activeLevels.length - 1,
      Math.floor(progress * activeLevels.length)
    );
    const targetLv = activeLevels[lvIdx];
    let candidate = byLevel[targetLv].find((c) => !usedIds.has(c.id));

    if (!candidate) {
      for (const fallbackLv of activeLevels) {
        candidate = byLevel[fallbackLv].find((c) => !usedIds.has(c.id));
        if (candidate) break;
      }
    }
    if (candidate) {
      usedIds.add(candidate.id);
      result.push(candidate);
    }
  }

  return result;
}
