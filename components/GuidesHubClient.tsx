'use client';

import Link from 'next/link';
import { PSEO_GUIDES_RU_ONLY } from '../data/pseo-guides';
import { BASE } from '../lib/seo';
import { CookieSettingsLink } from './CookieSettingsLink';

// RU-first MVP: the guides hub lists only the Russian guides
export function GuidesHubClient() {
  const guides = PSEO_GUIDES_RU_ONLY;

  return (
    <div className="ig-shell" lang="ru">
      <header className="ig-topbar">
        <a href={BASE + '/'} className="ig-brand">
          <span className="ig-brand-dot" aria-hidden="true" />
          <span>YesYes</span>
        </a>

        <div className="ig-nav-right">
          <a href={BASE + '/'} className="ig-guides-link">
            Играть
          </a>
        </div>
      </header>

      <main>
        <section className="ig-hero">
          <div className="ig-badge">✦ {guides.length} гайдов для пар · с мини-колодой карточек</div>
          <h1 className="ig-h1">Гайды YesYes для пар и идеи для вечера</h1>
          <p className="ig-lead">
            Практичные и нежные сценарии для вечера вдвоём, ритуалы для пар на расстоянии, идеи для отеля
            и романтичные вопросы - в каждом гайде есть мини-колода из 5 карточек, в которую можно сыграть прямо здесь.
          </p>
        </section>

        <section className="ig-guides-grid">
          {guides.map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}/`} className="ig-guide-card">
              <div>
                <div className="ig-guide-meta">
                  <span>{g.category}</span>
                  <span>·</span>
                  <span>{g.readMinutes} мин</span>
                  <span>·</span>
                  <span>5 карточек</span>
                </div>
                <h3>{g.title}</h3>
                <p>{g.description}</p>
              </div>
              <span style={{ color: 'var(--ig-accent-hi)', fontWeight: 600, fontSize: '0.88rem' }}>
                Читать и играть →
              </span>
            </Link>
          ))}
        </section>
      </main>

      <footer className="ig-footer">
        <span>YesYes · гайды для пар 18+</span>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <a href={BASE + '/'}>Игра YesYes</a>
          <CookieSettingsLink />
        </div>
      </footer>
    </div>
  );
}
