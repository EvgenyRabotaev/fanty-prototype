'use client';

import React, { useState } from 'react';
import type { GuideFaq, GuideMiniCard } from '../data/pseo-types';
import { GUIDE_UI } from '../data/pseo-guides';
import { BASE, type AppLang } from '../lib/seo';
import { trackEvent } from '../lib/analytics';

export function GuideMiniDeckWidget({
  slug,
  lang,
  title,
  subtitle,
  cards,
}: {
  slug: string;
  lang: AppLang;
  title: string;
  subtitle: string;
  cards: GuideMiniCard[];
}) {
  const ui = GUIDE_UI[lang];
  const [idx, setIdx] = useState(0);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(true);

  const card = cards[idx % cards.length];
  const gameUrl = BASE + '/'; // RU-first MVP: root is the Russian game

  function handleAction(want: boolean) {
    if (want && !savedIds.includes(card.id)) {
      setSavedIds((prev) => [...prev, card.id]);
    }
    trackEvent('sample_card_flipped', {
      source: 'pseo_guide',
      slug,
      lang,
      cardId: card.id,
      want,
    });
    setFlipped(false);
    setTimeout(() => {
      setIdx((prev) => (prev + 1) % cards.length);
      setFlipped(true);
    }, 90);
  }

  return (
    <section className="ig-section" aria-label={title}>
      <h2 className="ig-section-title">{title}</h2>
      <p className="ig-section-sub">{subtitle}</p>

      <div className="ig-deck-stage" style={{ opacity: flipped ? 1 : 0.72, transition: 'opacity 0.12s ease' }}>
        <div className="ig-deck-meta">
          <span>{card.levelLabel}</span>
          <span>
            {(idx % cards.length) + 1} / {cards.length}
          </span>
        </div>
        <p className="ig-card-text">{card.prompt}</p>
        <p className="ig-card-tip">✦ {card.hint}</p>

        <div className="ig-cta-row">
          <button
            type="button"
            className="ig-vote-btn is-yes"
            style={{ flex: 1 }}
            onClick={() => handleAction(true)}
          >
            {ui.wantBtn}
          </button>
          <button
            type="button"
            className="ig-vote-btn is-no"
            style={{ flex: 1 }}
            onClick={() => handleAction(false)}
          >
            {ui.skipBtn}
          </button>
        </div>
      </div>

      <div className="ig-deck-progress">
        <span>{ui.savedCount(savedIds.length, cards.length)}</span>
        <a
          href={gameUrl}
          className="ig-btn-primary"
          onClick={() => trackEvent('cta_click', { source: 'pseo_mini_deck', slug, lang })}
        >
          {ui.ctaBtn}
        </a>
      </div>
    </section>
  );
}

export function GuideFaqAccordion({ faqs, title }: { faqs: GuideFaq[]; title: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="ig-section">
      <h2 className="ig-section-title">{title}</h2>
      <div className="ig-faq-list">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={faq.question} className="ig-faq-item">
              <button
                type="button"
                className="ig-faq-q"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : i)}
              >
                <span>{faq.question}</span>
                <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && <div className="ig-faq-a">{faq.answer}</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
