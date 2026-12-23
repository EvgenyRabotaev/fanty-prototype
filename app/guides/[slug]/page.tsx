import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PSEO_GUIDES, GUIDE_UI, getGuideBySlug, getRelatedGuides } from '../../../data/pseo-guides';
import { SITE, ogFor, BASE, LANG_PATHS, ALL_LANG_ALTERNATES, type AppLang } from '../../../lib/seo';
import { GuideMiniDeckWidget, GuideFaqAccordion } from '../../../components/GuideInteractiveWidgets';

export function generateStaticParams() {
  return PSEO_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};

  const canonical = `${SITE}/guides/${guide.slug}/`;
  const ogKey = /valentin|14-fevral|fevral/.test(guide.slug) ? 'valentine' : /long-distance|rasstoyan|distance/.test(guide.slug) ? 'ldr' : guide.lang === 'ru' ? 'ru' : 'en';
  const og = ogFor(ogKey, guide.metaTitle, guide.description);
  return {
    title: guide.metaTitle,
    description: guide.description,
    alternates: {
      canonical,
      languages: {
        [guide.lang]: canonical,
        'x-default': SITE + '/guides/',
      },
    },
    openGraph: {
      type: 'article',
      title: guide.metaTitle,
      description: guide.description,
      url: canonical,
      siteName: 'YesYes',
      images: og.images,
    },
    twitter: og.twitter,
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const ui = GUIDE_UI[guide.lang];
  const related = getRelatedGuides(guide);
  const canonical = `${SITE}/guides/${guide.slug}/`;
  const mainGameUrl = BASE + LANG_PATHS[guide.lang];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'YesYes', item: SITE + LANG_PATHS[guide.lang] },
      { '@type': 'ListItem', position: 2, name: ui.guidesLabel, item: SITE + '/guides/' },
      { '@type': 'ListItem', position: 3, name: guide.title, item: canonical },
    ],
  };

  return (
    <div className="ig-shell" lang={guide.lang}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <header className="ig-topbar">
        <a href={mainGameUrl} className="ig-brand">
          <span className="ig-brand-dot" aria-hidden="true" />
          <span>YesYes</span>
        </a>

        <div className="ig-nav-right">
          <nav className="ig-lang-bar" aria-label="Language switcher">
            {(['en', 'ru', 'de', 'es', 'fr', 'pl'] as AppLang[]).map((l) => (
              <a
                key={l}
                href={BASE + LANG_PATHS[l]}
                className={`ig-lang-pill ${l === guide.lang ? 'is-active' : ''}`}
                hrefLang={l}
              >
                {l.toUpperCase()}
              </a>
            ))}
          </nav>
          <Link href="/guides/" className="ig-guides-link">
            {ui.guidesLabel}
          </Link>
        </div>
      </header>

      <nav className="ig-breadcrumbs" aria-label="Breadcrumb">
        <a href={mainGameUrl}>{ui.homeLabel}</a>
        <span>/</span>
        <Link href="/guides/">{ui.guidesLabel}</Link>
        <span>/</span>
        <span>{guide.category}</span>
      </nav>

      <main>
        <article className="ig-hero">
          <div className="ig-badge">
            <span>{guide.lang.toUpperCase()}</span>
            <span>·</span>
            <span>{guide.category}</span>
            <span>·</span>
            <span>
              {guide.readMinutes} {ui.readTimeSuffix}
            </span>
          </div>
          <h1 className="ig-h1">{guide.title}</h1>
          <p className="ig-lead">{guide.intro}</p>
          <div className="ig-cta-row">
            <a href={mainGameUrl} className="ig-btn-primary">
              {ui.ctaBtn}
            </a>
            <a href="#embedded-deck" className="ig-btn-secondary">
              {guide.miniDeckTitle}
            </a>
          </div>
        </article>

        {/* Embedded Interactive Mini-Game Widget */}
        <div id="embedded-deck">
          <GuideMiniDeckWidget
            slug={guide.slug}
            lang={guide.lang}
            title={guide.miniDeckTitle}
            subtitle={guide.miniDeckSub}
            cards={guide.miniDeck}
          />
        </div>

        {/* Rich Editorial Sections */}
        <section className="ig-section ig-article-body">
          {guide.sections.map((sec) => (
            <div key={sec.heading}>
              <h2>{sec.heading}</h2>
              <p>{sec.body}</p>
              <ul>
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* Mid-Article CTA */}
        <section className="ig-section" style={{ textAlign: 'center' }}>
          <h2 className="ig-section-title">{ui.ctaTitle}</h2>
          <p className="ig-section-sub" style={{ maxWidth: 560, margin: '0 auto 18px' }}>
            {ui.ctaBody}
          </p>
          <a href={mainGameUrl} className="ig-btn-primary">
            {ui.ctaBtn}
          </a>
        </section>

        {/* Interactive FAQ Accordion */}
        <GuideFaqAccordion faqs={guide.faqs} title={ui.faqTitle} />

        {/* Related Guides Internal Linking Mesh */}
        <section className="ig-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
            <h2 className="ig-section-title" style={{ margin: 0 }}>
              {ui.relatedTitle}
            </h2>
            <Link href="/guides/" style={{ color: 'var(--ig-gold)', fontWeight: 600, fontSize: '0.9rem' }}>
              {ui.guidesLabel} →
            </Link>
          </div>
          <div className="ig-guides-grid">
            {related.map((r) => (
              <Link key={r.slug} href={`/guides/${r.slug}/`} className="ig-guide-card">
                <div>
                  <div className="ig-guide-meta">
                    <span>{r.lang.toUpperCase()}</span>
                    <span>·</span>
                    <span>{r.category}</span>
                    <span>·</span>
                    <span>{r.readMinutes} min</span>
                  </div>
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                </div>
                <span style={{ color: 'var(--ig-accent-hi)', fontWeight: 600, fontSize: '0.88rem' }}>→</span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="ig-footer">
        <span>YesYes · {guide.category}</span>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          {Object.keys(ALL_LANG_ALTERNATES)
            .filter((k) => k !== 'x-default')
            .map((l) => (
              <a key={l} href={BASE + LANG_PATHS[l as AppLang]}>
                {l.toUpperCase()}
              </a>
            ))}
          <Link href="/guides/">{ui.guidesLabel}</Link>
        </div>
      </footer>
    </div>
  );
}
