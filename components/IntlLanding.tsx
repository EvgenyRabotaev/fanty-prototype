'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { INTL_LOCALES, type HeatLevel } from '../data/intl-decks';
import { PSEO_GUIDES } from '../data/pseo-guides';
import { BASE, type AppLang, type IntlLang, LANG_PATHS } from '../lib/seo';
import { trackEvent } from '../lib/analytics';

const ALL_LANGS: { code: AppLang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'ru', label: 'RU' },
  { code: 'de', label: 'DE' },
  { code: 'es', label: 'ES' },
  { code: 'fr', label: 'FR' },
  { code: 'pl', label: 'PL' },
];

export function IntlLanding({ lang }: { lang: IntlLang }) {
  const data = INTL_LOCALES[lang];
  const [selectedLevel, setSelectedLevel] = useState<HeatLevel | 'all'>('all');
  const [index, setIndex] = useState(0);
  const [votes, setVotes] = useState<Record<string, 'yes' | 'maybe' | 'no'>>({});
  const [showMatches, setShowMatches] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [codeError, setCodeError] = useState(false);

  const visibleCards = useMemo(
    () => (selectedLevel === 'all' ? data.cards : data.cards.filter((c) => c.level === selectedLevel)),
    [data.cards, selectedLevel]
  );

  const safeIndex = visibleCards.length > 0 ? index % visibleCards.length : 0;
  const activeCard = visibleCards[safeIndex] || data.cards[0];

  const votedCount = Object.keys(votes).length;
  const yesCards = useMemo(
    () => data.cards.filter((c) => votes[c.id] === 'yes' || votes[c.id] === 'maybe'),
    [data.cards, votes]
  );

  const matchedPreview = useMemo(() => {
    if (yesCards.length > 0) return yesCards.slice(0, 4);
    return [data.cards[0], data.cards[4], data.cards[8], data.cards[12]];
  }, [yesCards, data.cards]);

  const relatedGuides = useMemo(
    () => PSEO_GUIDES.filter((g) => data.relatedGuideSlugs.includes(g.slug)),
    [data.relatedGuideSlugs]
  );

  function handleVote(choice: 'yes' | 'maybe' | 'no') {
    const nextVotes = { ...votes, [activeCard.id]: choice };
    setVotes(nextVotes);
    trackEvent('sample_card_flipped', {
      lang,
      cardId: activeCard.id,
      level: activeCard.level,
      choice,
    });
    if (safeIndex + 1 < visibleCards.length) {
      setIndex(safeIndex + 1);
    } else {
      setShowMatches(true);
      trackEvent('match_screen_seen', {
        lang,
        yesCount: Object.values(nextVotes).filter((v) => v === 'yes').length,
      });
    }
  }

  function handleCodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (cleaned === 'YESYES2027' || cleaned === 'YESYES') {
      setUnlocked(true);
      setCodeError(false);
      trackEvent('access_code_activated', { lang, code: cleaned });
    } else {
      setCodeError(true);
    }
  }

  const mainGameRoomUrl = `${BASE}/?room=1`;

  return (
    <div className="ig-shell">
      <header className="ig-topbar">
        <Link href={LANG_PATHS[lang]} className="ig-brand">
          <span className="ig-brand-dot" aria-hidden="true" />
          <span>YesYes</span>
        </Link>

        <div className="ig-nav-right">
          <nav className="ig-lang-bar" aria-label="Language switcher">
            {ALL_LANGS.map((l) => (
              <a
                key={l.code}
                href={BASE + LANG_PATHS[l.code]}
                className={`ig-lang-pill ${l.code === lang ? 'is-active' : ''}`}
                hrefLang={l.code}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <Link href="/guides/" className="ig-guides-link">
            Guides (20)
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="ig-hero">
          <div className="ig-badge">
            <span>{data.flag}</span>
            <span>{data.badge}</span>
          </div>
          <h1 className="ig-h1">{data.h1}</h1>
          <p className="ig-lead">{data.lead}</p>
          <div className="ig-cta-row">
            <a
              href={mainGameRoomUrl}
              className="ig-btn-primary"
              onClick={() => trackEvent('cta_click', { lang, target: 'start_2phone_room' })}
            >
              {data.ctaRoom}
            </a>
            <a
              href="#mini-deck"
              className="ig-btn-secondary"
              onClick={() => trackEvent('cta_click', { lang, target: 'jump_mini_deck' })}
            >
              {data.ctaDeck}
            </a>
          </div>
          <div className="ig-trust-row">
            {data.trustItems.map((item) => (
              <span key={item}>✓ {item}</span>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="ig-section">
          <h2 className="ig-section-title">{data.howTitle}</h2>
          <p className="ig-section-sub">{data.howSub}</p>
          <div className="ig-grid-3">
            {data.steps.map((step, i) => (
              <article key={step.title} className="ig-step-card">
                <div className="ig-step-num">{i + 1}</div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Playable Secret Desire Mini-Deck */}
        <section id="mini-deck" className="ig-section">
          <h2 className="ig-section-title">{data.deckTitle}</h2>
          <p className="ig-section-sub">{data.deckSub}</p>

          <div className="ig-level-pills" role="tablist">
            <button
              type="button"
              className={`ig-level-pill ${selectedLevel === 'all' ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedLevel('all');
                setIndex(0);
              }}
            >
              {data.allLevelsLabel} ({data.cards.length})
            </button>
            {([1, 2, 3, 4] as HeatLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`ig-level-pill ${selectedLevel === lvl ? 'is-active' : ''}`}
                onClick={() => {
                  setSelectedLevel(lvl);
                  setIndex(0);
                }}
              >
                {data.levelLabels[lvl]}
              </button>
            ))}
          </div>

          <div className="ig-deck-stage">
            <div className="ig-deck-meta">
              <span>{data.levelLabels[activeCard.level]}</span>
              <span>
                {safeIndex + 1} / {visibleCards.length}
              </span>
            </div>
            <p className="ig-card-text">{activeCard.text}</p>
            <p className="ig-card-tip">✦ {activeCard.tip}</p>

            <div className="ig-vote-row">
              <button type="button" className="ig-vote-btn is-yes" onClick={() => handleVote('yes')}>
                {data.voteYes}
              </button>
              <button type="button" className="ig-vote-btn is-maybe" onClick={() => handleVote('maybe')}>
                {data.voteMaybe}
              </button>
              <button type="button" className="ig-vote-btn is-no" onClick={() => handleVote('no')}>
                {data.voteNo}
              </button>
            </div>
          </div>

          <div className="ig-deck-progress">
            <span>
              {data.progressLabel(
                votedCount,
                data.cards.length,
                Object.values(votes).filter((v) => v === 'yes').length
              )}
            </span>
            <div className="ig-cta-row">
              <button
                type="button"
                className="ig-btn-secondary"
                onClick={() => {
                  setShowMatches(true);
                  trackEvent('match_screen_seen', { lang, source: 'manual_preview' });
                }}
              >
                {data.simulateMatchBtn}
              </button>
              <button
                type="button"
                className="ig-btn-secondary"
                onClick={() => {
                  setVotes({});
                  setIndex(0);
                  setShowMatches(false);
                }}
              >
                {data.resetDeckBtn}
              </button>
            </div>
          </div>
        </section>

        {/* Match-Screen Preview & Regional Pricing + Access Code */}
        <section id="matches" className="ig-section">
          <h2 className="ig-section-title">{data.matchTitle}</h2>
          <p className="ig-section-sub">{data.matchSub}</p>

          <div className="ig-match-grid">
            <div className="ig-match-list">
              {matchedPreview.map((card, idx) => {
                const isLocked = !unlocked && idx >= 2 && !showMatches;
                return (
                  <div key={card.id} className={`ig-match-item ${isLocked ? 'is-locked' : ''}`}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ig-gold)', marginBottom: 4 }}>
                      {data.levelLabels[card.level]} · {isLocked ? '🔒' : '✓ Match'}
                    </div>
                    <div>{isLocked ? data.lockedCardHint : card.text}</div>
                  </div>
                );
              })}
              {unlocked && <div className="ig-status-ok">✓ {data.matchUnlockedNote}</div>}
            </div>

            <div className="ig-paybox">
              <h3 style={{ margin: '0 0 6px', fontFamily: 'var(--ig-serif)', fontSize: '1.45rem' }}>
                {data.paywallTitle}
              </h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ig-muted)' }}>{data.paywallSub}</p>

              <div className="ig-price-row">
                <div className="ig-price-card">
                  <div className="ig-price-val">{data.eveningPrice}</div>
                  <div className="ig-price-lbl">{data.eveningLabel}</div>
                </div>
                <div className="ig-price-card is-best">
                  <div className="ig-price-val">{data.foreverPrice}</div>
                  <div className="ig-price-lbl">{data.foreverLabel}</div>
                </div>
              </div>

              <a
                href={mainGameRoomUrl}
                className="ig-btn-primary"
                style={{ width: '100%' }}
                onClick={() => trackEvent('paywall_opened', { lang, price: data.foreverPrice })}
              >
                {data.ctaRoom}
              </a>

              <form className="ig-code-form" onSubmit={handleCodeSubmit}>
                <input
                  type="text"
                  className="ig-code-input"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder={data.codePlaceholder}
                  aria-label={data.codePlaceholder}
                />
                <button type="submit" className="ig-btn-secondary">
                  {data.codeBtn}
                </button>
              </form>
              <div style={{ fontSize: '0.78rem', color: 'var(--ig-soft)', marginTop: 6 }}>{data.codeHint}</div>
              {unlocked && <div className="ig-status-ok">{data.codeOk}</div>}
              {codeError && <div className="ig-status-err">{data.codeErr}</div>}
            </div>
          </div>
        </section>

        {/* Native Language Guides */}
        <section className="ig-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
            <h2 className="ig-section-title" style={{ margin: 0 }}>{data.guidesTitle}</h2>
            <Link href="/guides/" style={{ color: 'var(--ig-gold)', fontWeight: 600, fontSize: '0.9rem' }}>
              {data.guidesAllLink}
            </Link>
          </div>
          <div className="ig-guides-grid">
            {relatedGuides.map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}/`} className="ig-guide-card">
                <div>
                  <div className="ig-guide-meta">
                    <span>{g.lang.toUpperCase()}</span>
                    <span>·</span>
                    <span>{g.category}</span>
                    <span>·</span>
                    <span>{g.readMinutes} min</span>
                  </div>
                  <h3>{g.title}</h3>
                  <p>{g.description}</p>
                </div>
                <span style={{ color: 'var(--ig-accent-hi)', fontWeight: 600, fontSize: '0.88rem' }}>
                  →
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="ig-footer">
        <span>YesYes · 18+ Couples Game · {data.nativeName}</span>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <a href={BASE + '/'}>EN</a>
          <a href={BASE + '/ru/'}>RU</a>
          <a href={BASE + '/de/'}>DE</a>
          <a href={BASE + '/es/'}>ES</a>
          <a href={BASE + '/fr/'}>FR</a>
          <a href={BASE + '/pl/'}>PL</a>
          <Link href="/guides/">Guides</Link>
        </div>
      </footer>
    </div>
  );
}
