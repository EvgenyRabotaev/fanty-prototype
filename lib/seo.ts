import type { Metadata, Viewport } from 'next';

export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://yesyesgame.app').replace(/\/$/, '');
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** SITE already includes the base path (e.g. https://evgenyrabotaev.github.io/fanty-prototype), so do not add BASE here. */
export type OgKey = 'ru' | 'en' | 'valentine' | 'ldr';
export function ogImage(key: OgKey, alt: string) {
  const url = SITE + '/og/og-' + key + '.png';
  return { url, width: 1200, height: 630, alt, type: 'image/png' };
}
export function ogFor(key: OgKey, title: string, description: string) {
  const img = ogImage(key, title);
  return {
    images: [img],
    twitter: { card: 'summary_large_image' as const, title, description, images: [img.url] },
  };
}

export type AppLang = 'en' | 'ru' | 'de' | 'es' | 'fr' | 'pl';
export type IntlLang = 'de' | 'es' | 'fr' | 'pl';

export const LANG_PATHS: Record<AppLang, string> = {
  en: '/',
  ru: '/ru/',
  de: '/de/',
  es: '/es/',
  fr: '/fr/',
  pl: '/pl/',
};

export const ALL_LANG_ALTERNATES: Record<string, string> = {
  en: SITE + '/',
  ru: SITE + '/ru/',
  de: SITE + '/de/',
  es: SITE + '/es/',
  fr: SITE + '/fr/',
  pl: SITE + '/pl/',
  'x-default': SITE + '/',
};

const copy: Record<AppLang, { title: string; description: string; og: string; locale: string; path: string }> = {
  ru: {
    title: 'YesYes - скажите «да» друг другу. Игра для пар 18+',
    description:
      'YesYes - игра для пар 18+: тайный опрос на двух телефонах, в колоду попадает только то, на что вы оба сказали «да». Карточки-фанты - нежно, чувственно, без пошлости.',
    og: 'Скажите «да» друг другу. Тайный опрос желаний, колода из совпадений, карточки-фанты для пар.',
    locale: 'ru_RU',
    path: '/',
  },
  en: {
    title: 'YesYes - say yes to each other. A couples game 18+',
    description:
      'YesYes is a game for couples 18+: a secret survey on two phones; only what you both said "yes" to goes into the deck. Dare-style cards - gentle, sensual, never crude.',
    og: 'Say yes to each other. A secret desire survey, a deck made of your matches, dare cards for couples.',
    locale: 'en_US',
    path: '/',
  },
  de: {
    title: 'YesYes - Das geheime Wünsche-Spiel für Paare 18+',
    description:
      'YesYes ist das stilvolle Wünsche-Spiel für Paare auf zwei Handys: Niemand sieht dein „Nein“ - nur eure gemeinsamen „Ja“-Momente landen im persönlichen Karten-Deck.',
    og: 'Sagt Ja zueinander. Geheimer Wünsche-Check auf zwei Smartphones, stilvolle Paarkarten ohne Kitsch.',
    locale: 'de_DE',
    path: '/de/',
  },
  es: {
    title: 'YesYes - El juego secreto de deseos para parejas 18+',
    description:
      'YesYes es el juego íntimo y elegante para parejas en dos móviles: nadie ve tus «no» y solo vuestros «sí» compartidos entran en la baraja de la noche.',
    og: 'Decíos que sí. Cuestionario secreto en dos teléfonos y cartas románticas y sensuales solo con vuestras coincidencias.',
    locale: 'es_ES',
    path: '/es/',
  },
  fr: {
    title: 'YesYes - Le jeu secret des envies pour couples 18+',
    description:
      'YesYes est le jeu complice pour couples sur deux téléphones : personne ne voit vos « non », seuls vos « oui » partagés composent le deck de votre soirée.',
    og: 'Dites-vous oui. Questionnaire secret sur deux téléphones et cartes sensuelles élégantes tirées de vos envies communes.',
    locale: 'fr_FR',
    path: '/fr/',
  },
  pl: {
    title: 'YesYes - Sekretna gra pragnień dla par 18+',
    description:
      'YesYes to elegancka gra dla par na dwa telefony: nikt nie widzi Twoich „nie”, a do talii wieczoru trafia tylko to, na co oboje powiedzieliście „tak”.',
    og: 'Powiedzcie sobie tak. Sekretna ankieta pragnień na dwa telefony i zmysłowe karty dopasowane do Was obojga.',
    locale: 'pl_PL',
    path: '/pl/',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0d0610',
};

export function metaFor(lang: AppLang): Metadata {
  const c = copy[lang];
  const og = ogFor(lang === 'ru' ? 'ru' : 'en', c.title, c.og);
  return {
    metadataBase: new URL(SITE + '/'),
    title: c.title,
    description: c.description,
    manifest: BASE + '/manifest.webmanifest',
    icons: { icon: [{ url: BASE + '/favicon.svg', type: 'image/svg+xml' }] },
    // RU-first MVP: single Russian site at root, no hreflang alternates for now
    alternates: {
      canonical: SITE + c.path,
    },
    openGraph: {
      type: 'website',
      title: c.title,
      siteName: 'YesYes',
      description: c.og,
      locale: c.locale,
      url: SITE + c.path,
      images: og.images,
    },
    twitter: og.twitter,
  };
}

export function metaForIntl(lang: IntlLang): Metadata {
  return metaFor(lang);
}
