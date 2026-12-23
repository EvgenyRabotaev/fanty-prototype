import type { AppLang } from '../lib/seo';
import type { PseoGuide } from './pseo-types';
import { PSEO_GUIDES_EN } from './pseo-guides-en';
import { PSEO_GUIDES_RU } from './pseo-guides-ru';
import { PSEO_GUIDES_INTL } from './pseo-guides-intl';

export type { PseoGuide, GuideSection, GuideMiniCard, GuideFaq } from './pseo-types';

export const PSEO_GUIDES: PseoGuide[] = [
  ...PSEO_GUIDES_EN,
  ...PSEO_GUIDES_RU,
  ...PSEO_GUIDES_INTL,
];

// RU-first MVP: only Russian guides are published
export const PSEO_GUIDES_RU_ONLY: PseoGuide[] = PSEO_GUIDES.filter((g) => g.lang === 'ru');

export function getGuideBySlug(slug: string): PseoGuide | undefined {
  return PSEO_GUIDES_RU_ONLY.find((g) => g.slug === slug);
}

export function getRelatedGuides(guide: PseoGuide): PseoGuide[] {
  const mapped = guide.relatedSlugs
    .map((s) => PSEO_GUIDES_RU_ONLY.find((g) => g.slug === s))
    .filter((g): g is PseoGuide => Boolean(g));
  if (mapped.length >= 4) return mapped.slice(0, 4);
  const extras = PSEO_GUIDES_RU_ONLY.filter((g) => g.slug !== guide.slug && !mapped.some((m) => m.slug === g.slug));
  return [...mapped, ...extras].slice(0, 4);
}

export const GUIDE_UI: Record<
  AppLang,
  {
    homeLabel: string;
    guidesLabel: string;
    wantBtn: string;
    skipBtn: string;
    flipHint: string;
    savedCount: (n: number, total: number) => string;
    ctaTitle: string;
    ctaBody: string;
    ctaBtn: string;
    faqTitle: string;
    relatedTitle: string;
    readTimeSuffix: string;
  }
> = {
  en: {
    homeLabel: 'YesYes Game',
    guidesLabel: 'All Guides',
    wantBtn: '♥ Want to try',
    skipBtn: 'Next card →',
    flipHint: 'Tap a button to draw the next card',
    savedCount: (n, total) => `Saved to your mini-deck: ${n} of ${total}`,
    ctaTitle: 'Ready to play on two phones?',
    ctaBody: 'Open a private YesYes room - nobody ever sees your "no", only your shared "yes" matches.',
    ctaBtn: 'Launch YesYes (EN) →',
    faqTitle: 'Frequently Asked Questions',
    relatedTitle: 'Related Couples Guides',
    readTimeSuffix: 'min read',
  },
  ru: {
    homeLabel: 'Игра YesYes',
    guidesLabel: 'Все гайды',
    wantBtn: '♥ Хочу попробовать',
    skipBtn: 'Следующая карта →',
    flipHint: 'Нажмите кнопку, чтобы вытянуть следующую карточку',
    savedCount: (n, total) => `Отложено в мини-колоду: ${n} из ${total}`,
    ctaTitle: 'Готовы сыграть на двух телефонах?',
    ctaBody: 'Откройте приватную комнату YesYes - никто не увидит ваши «нет», в колоду попадут только взаимные «да».',
    ctaBtn: 'Открыть YesYes →',
    faqTitle: 'Частые вопросы',
    relatedTitle: 'Похожие гайды для пар',
    readTimeSuffix: 'мин чтения',
  },
  de: {
    homeLabel: 'YesYes Spiel',
    guidesLabel: 'Alle Guides',
    wantBtn: '♥ Will ich testen',
    skipBtn: 'Nächste Karte →',
    flipHint: 'Tippe auf einen Button für die nächste Karte',
    savedCount: (n, total) => `In deinem Mini-Deck gemerkt: ${n} von ${total}`,
    ctaTitle: 'Bereit für das volle Spiel auf zwei Handys?',
    ctaBody: 'Startet einen privaten YesYes-Raum - niemand sieht euer „Nein“, nur gemeinsame „Ja“-Matches.',
    ctaBtn: 'YesYes auf Deutsch starten →',
    faqTitle: 'Häufige Fragen',
    relatedTitle: 'Weitere Guides für Paare',
    readTimeSuffix: 'Min. Lesezeit',
  },
  es: {
    homeLabel: 'Juego YesYes',
    guidesLabel: 'Todas las guías',
    wantBtn: '♥ Quiero probarlo',
    skipBtn: 'Siguiente carta →',
    flipHint: 'Pulsa un botón para sacar la siguiente carta',
    savedCount: (n, total) => `Guardadas en tu mini-baraja: ${n} de ${total}`,
    ctaTitle: '¿Listos para jugar en dos móviles?',
    ctaBody: 'Abrid una sala privada de YesYes: nadie ve vuestros «no», solo vuestras coincidencias.',
    ctaBtn: 'Abrir YesYes (ES) →',
    faqTitle: 'Preguntas frecuentes',
    relatedTitle: 'Guías relacionadas para parejas',
    readTimeSuffix: 'min de lectura',
  },
  fr: {
    homeLabel: 'Jeu YesYes',
    guidesLabel: 'Tous les guides',
    wantBtn: '♥ J’ai envie d’essayer',
    skipBtn: 'Carte suivante →',
    flipHint: 'Cliquez pour tirer la carte suivante',
    savedCount: (n, total) => `Ajoutées à votre mini-deck : ${n} sur ${total}`,
    ctaTitle: 'Prêts à jouer sur deux téléphones ?',
    ctaBody: 'Lancez une salle privée YesYes - personne ne voit vos « non », seuls vos « oui » partagés apparaissent.',
    ctaBtn: 'Ouvrir YesYes (FR) →',
    faqTitle: 'Questions fréquentes',
    relatedTitle: 'Guides similaires pour couples',
    readTimeSuffix: 'min de lecture',
  },
  pl: {
    homeLabel: 'Gra YesYes',
    guidesLabel: 'Wszystkie poradniki',
    wantBtn: '♥ Chcę spróbować',
    skipBtn: 'Następna karta →',
    flipHint: 'Kliknij przycisk, aby odkryć kolejną kartę',
    savedCount: (n, total) => `Zapisane w mini-talii: ${n} z ${total}`,
    ctaTitle: 'Gotowi na pełną grę na dwa telefony?',
    ctaBody: 'Otwórzcie prywatny pokój YesYes - nikt nie widzi Twoich „nie”, liczą się tylko wspólne „tak”.',
    ctaBtn: 'Otwórz YesYes (PL) →',
    faqTitle: 'Najczęstsze pytania',
    relatedTitle: 'Powiązane poradniki dla par',
    readTimeSuffix: 'min czytania',
  },
};
