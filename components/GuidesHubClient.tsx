'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { PSEO_GUIDES } from '../data/pseo-guides';
import { BASE, LANG_PATHS, type AppLang } from '../lib/seo';
import { trackEvent } from '../lib/analytics';

const FILTERS: { code: AppLang | 'all'; label: string }[] = [
  { code: 'all', label: 'All (20)' },
  { code: 'en', label: 'EN (6)' },
  { code: 'ru', label: 'RU (6)' },
  { code: 'de', label: 'DE (2)' },
  { code: 'es', label: 'ES (2)' },
  { code: 'fr', label: 'FR (2)' },
  { code: 'pl', label: 'PL (2)' },
];

export function GuidesHubClient() {
  const [filter, setFilter] = useState<AppLang | 'all'>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? PSEO_GUIDES : PSEO_GUIDES.filter((g) => g.lang === filter)),
    [filter]
  );

  return (
    <div className="ig-shell">
      <header className="ig-topbar">
        <a href={BASE + '/'} className="ig-brand">
          <span className="ig-brand-dot" aria-hidden="true" />
          <span>YesYes</span>
        </a>

        <div className="ig-nav-right">
          <nav className="ig-lang-bar" aria-label="Language switcher">
            {(['en', 'ru', 'de', 'es', 'fr', 'pl'] as AppLang[]).map((l) => (
              <a key={l} href={BASE + LANG_PATHS[l]} className="ig-lang-pill" hrefLang={l}>
                {l.toUpperCase()}
              </a>
            ))}
          </nav>
          <Link href="/guides/" className="ig-guides-link">
            Guides (20)
          </Link>
        </div>
      </header>

      <main>
        <section className="ig-hero">
          <div className="ig-badge">✦ 6 Languages · 20 Interactive Couples Guides</div>
          <h1 className="ig-h1">YesYes Couples Guides & Playable Ideas</h1>
          <p className="ig-lead">
            Practical, tasteful date-night blueprints, long-distance rituals, boutique hotel ideas, and romantic
            prompts across EN, RU, DE, ES, FR, and PL — each with an embedded 5-card playable mini-deck.
          </p>

          <div className="ig-level-pills" role="tablist" aria-label="Filter guides by language">
            {FILTERS.map((f) => (
              <button
                key={f.code}
                type="button"
                className={`ig-level-pill ${filter === f.code ? 'is-active' : ''}`}
                onClick={() => {
                  setFilter(f.code);
                  trackEvent('cta_click', { target: 'guides_filter', lang: f.code });
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </section>

        <section className="ig-guides-grid">
          {filtered.map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}/`} className="ig-guide-card">
              <div>
                <div className="ig-guide-meta">
                  <span>{g.lang.toUpperCase()}</span>
                  <span>·</span>
                  <span>{g.category}</span>
                  <span>·</span>
                  <span>{g.readMinutes} min</span>
                  <span>·</span>
                  <span>5 cards</span>
                </div>
                <h3>{g.title}</h3>
                <p>{g.description}</p>
              </div>
              <span style={{ color: 'var(--ig-accent-hi)', fontWeight: 600, fontSize: '0.88rem' }}>
                Read & Play →
              </span>
            </Link>
          ))}
        </section>
      </main>

      <footer className="ig-footer">
        <span>YesYes · Editorial pSEO Library · 6 Languages</span>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <a href={BASE + '/'}>EN</a>
          <a href={BASE + '/ru/'}>RU</a>
          <a href={BASE + '/de/'}>DE</a>
          <a href={BASE + '/es/'}>ES</a>
          <a href={BASE + '/fr/'}>FR</a>
          <a href={BASE + '/pl/'}>PL</a>
        </div>
      </footer>
    </div>
  );
}
