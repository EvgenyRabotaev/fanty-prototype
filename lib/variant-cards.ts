import deckData from '../data/deck.json';

export type LevelId = 'nezhno' | 'teplo' | 'goryacho' | 'smelo';

export interface DeckCard {
  id: string;
  category: string;
  who: string;
  survey_tag: string;
  text_ru: string;
  text_en: string;
  seo_ok?: boolean;
  timer_sec: number | null;
  level: LevelId;
}

export const ALL_CARDS: DeckCard[] = (deckData as { cards: DeckCard[] }).cards;

export function cardsByLevel(level: LevelId): DeckCard[] {
  return ALL_CARDS.filter((c) => c.level === level);
}

// Curated warm date-night sampler (real tender & warm cards from deck.json)
export function getWarmSamplerCards(): DeckCard[] {
  const preferredIds = ['n-001', 'n-002', 't-001', 'n-004', 't-002', 'n-005', 't-004', 'n-003'];
  const map = new Map(ALL_CARDS.map((c) => [c.id, c]));
  const picked = preferredIds.map((id) => map.get(id)).filter((c): c is DeckCard => Boolean(c));
  return picked.length >= 6 ? picked : ALL_CARDS.slice(0, 8);
}

// Curated 3-card teaser for Noir secret survey
export function getNoirSurveyCards(): DeckCard[] {
  const preferredIds = ['t-001', 'g-001', 's-001'];
  const map = new Map(ALL_CARDS.map((c) => [c.id, c]));
  return preferredIds.map((id) => map.get(id)).filter((c): c is DeckCard => Boolean(c));
}

// Curated samples per level for Noir Heat Explorer
export function getLevelSamples(): Record<LevelId, DeckCard[]> {
  return {
    nezhno: cardsByLevel('nezhno').slice(0, 3),
    teplo: cardsByLevel('teplo').slice(0, 3),
    goryacho: cardsByLevel('goryacho').slice(0, 3),
    smelo: cardsByLevel('smelo').slice(0, 3),
  };
}

export type VibeId = 'talk' | 'romance' | 'flirt' | 'hot';

export function getVibeDeck(vibe: VibeId): DeckCard[] {
  if (vibe === 'talk') {
    return cardsByLevel('nezhno').filter((c) => c.category === 'разговор').slice(0, 12);
  }
  if (vibe === 'romance') {
    return cardsByLevel('nezhno').slice(4, 16);
  }
  if (vibe === 'flirt') {
    return cardsByLevel('teplo').slice(0, 12);
  }
  return [...cardsByLevel('goryacho').slice(0, 8), ...cardsByLevel('smelo').slice(0, 4)];
}

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export function gameHref(lang: 'ru' | 'en', hash?: string): string {
  const path = lang === 'ru' ? '/ru/' : '/';
  return BASE_PATH + path + (hash ? '#' + hash : '');
}
