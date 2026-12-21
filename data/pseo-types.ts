import type { AppLang } from '../lib/seo';

export interface GuideSection {
  heading: string;
  body: string;
  bullets: string[];
}

export interface GuideMiniCard {
  id: string;
  levelLabel: string;
  prompt: string;
  hint: string;
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface PseoGuide {
  slug: string;
  lang: AppLang;
  category: string;
  readMinutes: number;
  title: string;
  metaTitle: string;
  description: string;
  intro: string;
  sections: GuideSection[];
  miniDeckTitle: string;
  miniDeckSub: string;
  miniDeck: GuideMiniCard[];
  faqs: GuideFaq[];
  relatedSlugs: string[];
}
