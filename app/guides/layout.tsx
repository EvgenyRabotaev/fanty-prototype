import '../../components/intl-guides.css';
import type { Metadata } from 'next';
import { SITE, BASE, ogFor, viewport as vp } from '../../lib/seo';
import { CookieConsent } from '../../components/CookieConsent';

export const viewport = vp;

export const metadata: Metadata = {
  metadataBase: new URL(SITE + '/'),
  title: 'YesYes Guides — 20 Couples Date Night & Game Guides in 6 Languages',
  description:
    'Explore 20 interactive couples guides across English, Russian, German, Spanish, French, and Polish — each with a playable 5-card mini-deck.',
  icons: { icon: [{ url: BASE + '/favicon.svg', type: 'image/svg+xml' }] },
  alternates: { canonical: SITE + '/guides/' },
  openGraph: {
    type: 'website',
    siteName: 'YesYes',
    title: 'YesYes Guides — 20 Couples Date Night & Game Guides in 6 Languages',
    description: 'Explore 20 interactive couples guides across 6 languages — each with a playable 5-card mini-deck.',
    url: SITE + '/guides/',
    images: ogFor('en', 'YesYes Guides', '').images,
  },
  twitter: ogFor('en', 'YesYes Guides — 20 Couples Date Night & Game Guides in 6 Languages', 'Explore 20 interactive couples guides across 6 languages — each with a playable 5-card mini-deck.').twitter,
};

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
