import type { CookieRegionMode } from '../lib/analytics';

export type CookieLang = 'ru' | 'en' | 'de' | 'es' | 'fr' | 'pl';

export interface CookieCopy {
  flag: string;
  badge: string;
  lawTag: string;
  title: string;
  body: string;
  extraNote?: string;
  acceptLabel: string;
  rejectLabel?: string;
  settingsLabel: string;
  ccpaOptOutLabel?: string;
  strictOptIn: boolean;
}

export interface CookieUi {
  close: string;
  necessary: string;
  necessaryDesc: string;
  analytics: string;
  analyticsDesc: string;
  marketing: string;
  marketingDesc: string;
  preferences: string;
  preferencesDesc: string;
  save: string;
  back: string;
  reopen: string;
}

type RegionText = Omit<CookieCopy, 'flag' | 'strictOptIn'>;

const META: Record<CookieRegionMode, { flag: string; strictOptIn: boolean }> = {
  EU: { flag: '🇪🇺', strictOptIn: true },
  RU_DIRECT: { flag: '🇷🇺', strictOptIn: false },
  RU_VPN: { flag: '🛡️', strictOptIn: true },
  BY: { flag: '🇧🇾', strictOptIn: true },
  US: { flag: '🇺🇸', strictOptIn: false },
};

const TEXT: Record<CookieLang, Record<CookieRegionMode, RegionText>> = {
  ru: {
    EU: {
      badge: 'ЕС / UK · GDPR',
      lawTag: 'Согласие до включения',
      title: 'Cookies и конфиденциальность',
      body: 'Обязательные cookies нужны, чтобы работала комната на 2 телефона. Анонимную аналитику мы включаем только с вашего согласия.',
      extraNote: '18+ · Без согласия аналитика полностью выключена.',
      acceptLabel: 'Принять все',
      rejectLabel: 'Только необходимые',
      settingsLabel: 'Настроить',
    },
    RU_DIRECT: {
      badge: 'Россия · 152-ФЗ',
      lawTag: 'Уведомление',
      title: 'Файлы cookies и аналитика',
      body: 'Мы используем cookies и анонимную статистику, чтобы улучшать карточки и игру для пар. Продолжая пользоваться сайтом, вы соглашаетесь с этим.',
      extraNote: 'Персональные данные не собираются · аналитику можно отключить в настройках.',
      acceptLabel: 'Понятно, принять',
      settingsLabel: 'Настроить',
    },
    RU_VPN: {
      badge: 'Конфиденциальность · GDPR',
      lawTag: 'Согласие до включения',
      title: 'Cookies и конфиденциальность (18+)',
      body: 'Обязательные cookies нужны, чтобы работала комната на 2 телефона. Анонимную аналитику мы включаем только с вашего согласия.',
      extraNote: '18+ · Без согласия аналитика полностью выключена.',
      acceptLabel: 'Принять все',
      rejectLabel: 'Только необходимые',
      settingsLabel: 'Настроить',
    },
    BY: {
      badge: 'Беларусь · Закон № 99-З',
      lawTag: 'Требуется согласие',
      title: 'Согласие на cookies',
      body: 'Для аналитических cookies требуется ваше согласие. Обезличенная статистика может обрабатываться на серверах в ЕС.',
      extraNote: 'Можно отказаться - игра и комнаты на 2 телефона будут работать полностью.',
      acceptLabel: 'Принять',
      rejectLabel: 'Отказаться',
      settingsLabel: 'Настроить',
    },
    US: {
      badge: 'США · CCPA / CPRA',
      lawTag: 'Право на отказ',
      title: 'Ваш выбор конфиденциальности',
      body: 'Мы используем обязательные cookies для комнат на двоих и анонимную аналитику, чтобы улучшать YesYes. Вы можете отказаться от аналитики в любой момент.',
      acceptLabel: 'Понятно',
      settingsLabel: 'Настройки',
      ccpaOptOutLabel: 'Не продавать и не передавать мои персональные данные',
    },
  },
  en: {
    EU: {
      badge: 'EU / UK · GDPR',
      lawTag: 'Consent first',
      title: 'Cookies & privacy',
      body: 'Essential cookies keep the two-phone room working. Anonymous analytics is turned on only with your consent.',
      extraNote: '18+ · Without consent, analytics stays fully off.',
      acceptLabel: 'Accept all',
      rejectLabel: 'Essential only',
      settingsLabel: 'Customise',
    },
    RU_DIRECT: {
      badge: 'Russia · 152-FZ',
      lawTag: 'Notice',
      title: 'Cookies & analytics',
      body: 'We use cookies and anonymous statistics to improve the cards and the couples game. By continuing to use the site you agree to this.',
      extraNote: 'No personal data is collected · analytics can be turned off in settings.',
      acceptLabel: 'OK, accept',
      settingsLabel: 'Customise',
    },
    RU_VPN: {
      badge: 'Privacy · GDPR',
      lawTag: 'Consent first',
      title: 'Cookies & privacy (18+)',
      body: 'Essential cookies keep the two-phone room working. Anonymous analytics is turned on only with your consent.',
      extraNote: '18+ · Without consent, analytics stays fully off.',
      acceptLabel: 'Accept all',
      rejectLabel: 'Essential only',
      settingsLabel: 'Customise',
    },
    BY: {
      badge: 'Belarus · Law No. 99-Z',
      lawTag: 'Consent required',
      title: 'Cookie consent',
      body: 'Analytics cookies require your consent. Anonymised statistics may be processed on servers in the EU.',
      extraNote: 'You can decline - the game and two-phone rooms keep working fully.',
      acceptLabel: 'Accept',
      rejectLabel: 'Decline',
      settingsLabel: 'Customise',
    },
    US: {
      badge: 'USA · CCPA / CPRA',
      lawTag: 'Opt-out + GPC',
      title: 'Your privacy choices (18+)',
      body: 'We use essential cookies for couple rooms and anonymous analytics to improve YesYes. Under California CCPA/CPRA you may opt out of analytics sharing at any time.',
      acceptLabel: 'OK, got it',
      settingsLabel: 'Preferences',
      ccpaOptOutLabel: 'Do Not Sell or Share My Personal Information',
    },
  },
  de: {
    EU: {
      badge: 'EU / UK · DSGVO',
      lawTag: 'Erst nach Zustimmung',
      title: 'Cookies & Datenschutz',
      body: 'Notwendige Cookies halten den Raum für zwei Handys am Laufen. Anonyme Statistik aktivieren wir nur mit eurer Zustimmung.',
      extraNote: '18+ · Ohne Zustimmung bleibt die Statistik vollständig aus.',
      acceptLabel: 'Alle akzeptieren',
      rejectLabel: 'Nur notwendige',
      settingsLabel: 'Anpassen',
    },
    RU_DIRECT: {
      badge: 'Russland · 152-FZ',
      lawTag: 'Hinweis',
      title: 'Cookies & Statistik',
      body: 'Wir verwenden Cookies und anonyme Statistik, um die Karten und das Paarspiel zu verbessern. Mit der weiteren Nutzung stimmt ihr dem zu.',
      extraNote: 'Es werden keine personenbezogenen Daten erhoben.',
      acceptLabel: 'Okay, akzeptieren',
      settingsLabel: 'Anpassen',
    },
    RU_VPN: {
      badge: 'Datenschutz · DSGVO',
      lawTag: 'Erst nach Zustimmung',
      title: 'Cookies & Datenschutz (18+)',
      body: 'Notwendige Cookies halten den Raum für zwei Handys am Laufen. Anonyme Statistik aktivieren wir nur mit eurer Zustimmung.',
      extraNote: '18+ · Ohne Zustimmung bleibt die Statistik vollständig aus.',
      acceptLabel: 'Alle akzeptieren',
      rejectLabel: 'Nur notwendige',
      settingsLabel: 'Anpassen',
    },
    BY: {
      badge: 'Belarus · Gesetz Nr. 99-Z',
      lawTag: 'Zustimmung erforderlich',
      title: 'Cookie-Einwilligung',
      body: 'Für Statistik-Cookies ist eure Zustimmung erforderlich. Anonymisierte Statistik kann auf Servern in der EU verarbeitet werden.',
      extraNote: 'Ihr könnt ablehnen - Spiel und Räume für zwei Handys funktionieren weiterhin vollständig.',
      acceptLabel: 'Akzeptieren',
      rejectLabel: 'Ablehnen',
      settingsLabel: 'Anpassen',
    },
    US: {
      badge: 'USA · CCPA / CPRA',
      lawTag: 'Opt-out + GPC',
      title: 'Eure Datenschutzoptionen',
      body: 'Wir verwenden notwendige Cookies für Paar-Räume und anonyme Statistik, um YesYes zu verbessern. Ihr könnt der Weitergabe für Statistik jederzeit widersprechen.',
      acceptLabel: 'Okay, verstanden',
      settingsLabel: 'Einstellungen',
      ccpaOptOutLabel: 'Meine personenbezogenen Daten nicht verkaufen oder weitergeben',
    },
  },
  es: {
    EU: {
      badge: 'UE / UK · RGPD',
      lawTag: 'Solo con consentimiento',
      title: 'Cookies y privacidad',
      body: 'Las cookies necesarias permiten que funcione la sala para dos móviles. La analítica anónima solo se activa con vuestro consentimiento.',
      extraNote: '18+ · Sin consentimiento, la analítica permanece desactivada.',
      acceptLabel: 'Aceptar todo',
      rejectLabel: 'Solo necesarias',
      settingsLabel: 'Configurar',
    },
    RU_DIRECT: {
      badge: 'Rusia · 152-FZ',
      lawTag: 'Aviso',
      title: 'Cookies y analítica',
      body: 'Usamos cookies y estadísticas anónimas para mejorar las cartas y el juego para parejas. Al seguir navegando, aceptáis este uso.',
      extraNote: 'No se recogen datos personales.',
      acceptLabel: 'Entendido, aceptar',
      settingsLabel: 'Configurar',
    },
    RU_VPN: {
      badge: 'Privacidad · RGPD',
      lawTag: 'Solo con consentimiento',
      title: 'Cookies y privacidad (18+)',
      body: 'Las cookies necesarias permiten que funcione la sala para dos móviles. La analítica anónima solo se activa con vuestro consentimiento.',
      extraNote: '18+ · Sin consentimiento, la analítica permanece desactivada.',
      acceptLabel: 'Aceptar todo',
      rejectLabel: 'Solo necesarias',
      settingsLabel: 'Configurar',
    },
    BY: {
      badge: 'Bielorrusia · Ley n.º 99-Z',
      lawTag: 'Requiere consentimiento',
      title: 'Consentimiento de cookies',
      body: 'Las cookies analíticas requieren vuestro consentimiento. Las estadísticas anonimizadas pueden tratarse en servidores de la UE.',
      extraNote: 'Podéis rechazarlas: el juego y las salas para dos móviles seguirán funcionando por completo.',
      acceptLabel: 'Aceptar',
      rejectLabel: 'Rechazar',
      settingsLabel: 'Configurar',
    },
    US: {
      badge: 'EE. UU. · CCPA / CPRA',
      lawTag: 'Exclusión + GPC',
      title: 'Vuestras opciones de privacidad',
      body: 'Usamos cookies necesarias para las salas de pareja y analítica anónima para mejorar YesYes. Podéis oponeros a la analítica en cualquier momento.',
      acceptLabel: 'Entendido',
      settingsLabel: 'Preferencias',
      ccpaOptOutLabel: 'No vender ni compartir mi información personal',
    },
  },
  fr: {
    EU: {
      badge: 'UE / UK · RGPD',
      lawTag: 'Avec consentement',
      title: 'Cookies et confidentialité',
      body: 'Les cookies nécessaires font fonctionner la salle à deux téléphones. Les statistiques anonymes ne sont activées qu’avec votre consentement.',
      extraNote: '18+ · Sans consentement, les statistiques restent désactivées.',
      acceptLabel: 'Tout accepter',
      rejectLabel: 'Nécessaires uniquement',
      settingsLabel: 'Personnaliser',
    },
    RU_DIRECT: {
      badge: 'Russie · 152-FZ',
      lawTag: 'Information',
      title: 'Cookies et statistiques',
      body: 'Nous utilisons des cookies et des statistiques anonymes pour améliorer les cartes et le jeu pour couples. En continuant, vous l’acceptez.',
      extraNote: 'Aucune donnée personnelle n’est collectée.',
      acceptLabel: 'Compris, accepter',
      settingsLabel: 'Personnaliser',
    },
    RU_VPN: {
      badge: 'Confidentialité · RGPD',
      lawTag: 'Avec consentement',
      title: 'Cookies et confidentialité (18+)',
      body: 'Les cookies nécessaires font fonctionner la salle à deux téléphones. Les statistiques anonymes ne sont activées qu’avec votre consentement.',
      extraNote: '18+ · Sans consentement, les statistiques restent désactivées.',
      acceptLabel: 'Tout accepter',
      rejectLabel: 'Nécessaires uniquement',
      settingsLabel: 'Personnaliser',
    },
    BY: {
      badge: 'Biélorussie · Loi n° 99-Z',
      lawTag: 'Consentement requis',
      title: 'Consentement aux cookies',
      body: 'Les cookies statistiques nécessitent votre consentement. Des statistiques anonymisées peuvent être traitées sur des serveurs dans l’UE.',
      extraNote: 'Vous pouvez refuser : le jeu et les salles à deux téléphones fonctionnent entièrement.',
      acceptLabel: 'Accepter',
      rejectLabel: 'Refuser',
      settingsLabel: 'Personnaliser',
    },
    US: {
      badge: 'USA · CCPA / CPRA',
      lawTag: 'Opposition + GPC',
      title: 'Vos choix de confidentialité',
      body: 'Nous utilisons des cookies nécessaires pour les salles de couple et des statistiques anonymes pour améliorer YesYes. Vous pouvez vous y opposer à tout moment.',
      acceptLabel: 'Compris',
      settingsLabel: 'Préférences',
      ccpaOptOutLabel: 'Ne pas vendre ni partager mes informations personnelles',
    },
  },
  pl: {
    EU: {
      badge: 'UE / UK · RODO',
      lawTag: 'Tylko za zgodą',
      title: 'Pliki cookies i prywatność',
      body: 'Niezbędne pliki cookies umożliwiają działanie pokoju na dwa telefony. Anonimowe statystyki włączamy tylko za Waszą zgodą.',
      extraNote: '18+ · Bez zgody statystyki pozostają całkowicie wyłączone.',
      acceptLabel: 'Zaakceptuj wszystkie',
      rejectLabel: 'Tylko niezbędne',
      settingsLabel: 'Dostosuj',
    },
    RU_DIRECT: {
      badge: 'Rosja · 152-FZ',
      lawTag: 'Informacja',
      title: 'Cookies i statystyki',
      body: 'Używamy plików cookies i anonimowych statystyk, aby ulepszać karty i grę dla par. Korzystając dalej ze strony, wyrażacie na to zgodę.',
      extraNote: 'Nie zbieramy danych osobowych.',
      acceptLabel: 'Rozumiem, akceptuję',
      settingsLabel: 'Dostosuj',
    },
    RU_VPN: {
      badge: 'Prywatność · RODO',
      lawTag: 'Tylko za zgodą',
      title: 'Pliki cookies i prywatność (18+)',
      body: 'Niezbędne pliki cookies umożliwiają działanie pokoju na dwa telefony. Anonimowe statystyki włączamy tylko za Waszą zgodą.',
      extraNote: '18+ · Bez zgody statystyki pozostają całkowicie wyłączone.',
      acceptLabel: 'Zaakceptuj wszystkie',
      rejectLabel: 'Tylko niezbędne',
      settingsLabel: 'Dostosuj',
    },
    BY: {
      badge: 'Białoruś · Ustawa nr 99-Z',
      lawTag: 'Wymagana zgoda',
      title: 'Zgoda na pliki cookies',
      body: 'Cookies statystyczne wymagają Waszej zgody. Zanonimizowane statystyki mogą być przetwarzane na serwerach w UE.',
      extraNote: 'Możecie odmówić - gra i pokoje na dwa telefony będą działać w pełni.',
      acceptLabel: 'Akceptuję',
      rejectLabel: 'Odmawiam',
      settingsLabel: 'Dostosuj',
    },
    US: {
      badge: 'USA · CCPA / CPRA',
      lawTag: 'Sprzeciw + GPC',
      title: 'Wasze wybory dotyczące prywatności',
      body: 'Używamy niezbędnych cookies do pokoi dla par i anonimowych statystyk, aby ulepszać YesYes. Możecie się sprzeciwić w każdej chwili.',
      acceptLabel: 'Rozumiem',
      settingsLabel: 'Preferencje',
      ccpaOptOutLabel: 'Nie sprzedawaj ani nie udostępniaj moich danych osobowych',
    },
  },
};

export const COOKIE_UI: Record<CookieLang, CookieUi> = {
  ru: { close: 'Свернуть баннер', necessary: 'Обязательные', necessaryDesc: 'Состояние игры, язык, выбор cookies', analytics: 'Аналитика', analyticsDesc: 'Анонимная статистика использования', marketing: 'Маркетинг', marketingDesc: 'UTM-метки переходов', preferences: 'Персонализация', preferencesDesc: 'Запоминание уровня и настроек', save: 'Сохранить выбор', back: 'Назад', reopen: 'Настройки cookies' },
  en: { close: 'Minimise banner', necessary: 'Essential', necessaryDesc: 'Game state, language, cookie choice', analytics: 'Analytics', analyticsDesc: 'Anonymous usage statistics', marketing: 'Marketing', marketingDesc: 'UTM campaign tags', preferences: 'Preferences', preferencesDesc: 'Remembers level and settings', save: 'Save choice', back: 'Back', reopen: 'Cookie settings' },
  de: { close: 'Banner minimieren', necessary: 'Notwendig', necessaryDesc: 'Spielstand, Sprache, Cookie-Auswahl', analytics: 'Statistik', analyticsDesc: 'Anonyme Nutzungsstatistik', marketing: 'Marketing', marketingDesc: 'UTM-Kampagnen-Tags', preferences: 'Präferenzen', preferencesDesc: 'Merkt sich Stufe und Einstellungen', save: 'Auswahl speichern', back: 'Zurück', reopen: 'Cookie-Einstellungen' },
  es: { close: 'Minimizar aviso', necessary: 'Necesarias', necessaryDesc: 'Estado del juego, idioma, elección de cookies', analytics: 'Analítica', analyticsDesc: 'Estadísticas de uso anónimas', marketing: 'Marketing', marketingDesc: 'Etiquetas UTM de campaña', preferences: 'Preferencias', preferencesDesc: 'Recuerda el nivel y los ajustes', save: 'Guardar elección', back: 'Atrás', reopen: 'Ajustes de cookies' },
  fr: { close: 'Réduire la bannière', necessary: 'Nécessaires', necessaryDesc: 'État du jeu, langue, choix des cookies', analytics: 'Statistiques', analyticsDesc: 'Statistiques d’utilisation anonymes', marketing: 'Marketing', marketingDesc: 'Balises UTM de campagne', preferences: 'Préférences', preferencesDesc: 'Mémorise le niveau et les réglages', save: 'Enregistrer', back: 'Retour', reopen: 'Paramètres des cookies' },
  pl: { close: 'Zwiń baner', necessary: 'Niezbędne', necessaryDesc: 'Stan gry, język, wybór cookies', analytics: 'Statystyki', analyticsDesc: 'Anonimowe statystyki użycia', marketing: 'Marketing', marketingDesc: 'Znaczniki kampanii UTM', preferences: 'Preferencje', preferencesDesc: 'Zapamiętuje poziom i ustawienia', save: 'Zapisz wybór', back: 'Wstecz', reopen: 'Ustawienia cookies' },
};

export function cookieCopy(region: CookieRegionMode, lang: CookieLang): CookieCopy {
  return { ...META[region], ...TEXT[lang][region] };
}

const SHORT_COPY: Record<CookieLang, { title: string; optIn: string; russia: string; us: string }> = {
  ru: {
    title: 'Cookies на сайте',
    optIn: 'Аналитика включается только с вашего согласия. Отказ не помешает играть.',
    russia: 'Мы используем cookies и анонимную статистику. Продолжая пользоваться сайтом, вы соглашаетесь с этим.',
    us: 'Мы используем необходимые cookies и анонимную статистику. Вы можете отключить статистику в любой момент.',
  },
  en: {
    title: 'Cookies on this site',
    optIn: 'Analytics is only enabled with your consent. You can still play if you decline.',
    russia: 'We use cookies and anonymous statistics. By continuing to use the site, you agree to this.',
    us: 'We use essential cookies and anonymous statistics. You can turn off statistics at any time.',
  },
  de: {
    title: 'Cookies auf der Website',
    optIn: 'Die Analyse wird nur mit Ihrer Zustimmung aktiviert. Sie können auch ohne Zustimmung spielen.',
    russia: 'Wir verwenden Cookies und anonyme Statistiken. Wenn Sie die Website weiter nutzen, stimmen Sie dem zu.',
    us: 'Wir verwenden notwendige Cookies und anonyme Statistiken. Sie können die Statistiken jederzeit deaktivieren.',
  },
  es: {
    title: 'Cookies del sitio',
    optIn: 'La analítica solo se activa con vuestro consentimiento. Si la rechazáis, podréis seguir jugando.',
    russia: 'Usamos cookies y estadísticas anónimas. Al seguir usando el sitio, aceptáis este uso.',
    us: 'Usamos cookies necesarias y estadísticas anónimas. Podéis desactivar las estadísticas en cualquier momento.',
  },
  fr: {
    title: 'Cookies du site',
    optIn: 'Les statistiques ne sont activées qu’avec votre consentement. Vous pouvez jouer même en refusant.',
    russia: 'Nous utilisons des cookies et des statistiques anonymes. En continuant, vous acceptez cet usage.',
    us: 'Nous utilisons des cookies nécessaires et des statistiques anonymes. Vous pouvez désactiver les statistiques à tout moment.',
  },
  pl: {
    title: 'Cookies na stronie',
    optIn: 'Analityka włącza się tylko za waszą zgodą. Możecie odmówić i nadal grać.',
    russia: 'Używamy cookies i anonimowych statystyk. Korzystając dalej ze strony, wyrażacie na to zgodę.',
    us: 'Używamy niezbędnych cookies i anonimowych statystyk. Możecie wyłączyć statystyki w dowolnym momencie.',
  },
};

export function shortCookieCopy(region: CookieRegionMode, lang: CookieLang) {
  const copy = SHORT_COPY[lang];
  return {
    title: copy.title,
    body: region === 'RU_DIRECT' ? copy.russia : region === 'US' ? copy.us : copy.optIn,
  };
}

export function detectCookieLang(): CookieLang {
  if (typeof document === 'undefined') return 'en';
  const l = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  return (['ru', 'en', 'de', 'es', 'fr', 'pl'] as CookieLang[]).includes(l as CookieLang) ? (l as CookieLang) : 'en';
}
