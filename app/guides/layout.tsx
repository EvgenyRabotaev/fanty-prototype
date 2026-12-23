import '../../components/intl-guides.css';
import type { Metadata } from 'next';
import { SITE, BASE, ogFor, viewport as vp } from '../../lib/seo';
import { CookieConsent } from '../../components/CookieConsent';

export const viewport = vp;

export const metadata: Metadata = {
  metadataBase: new URL(SITE + '/'),
  title: 'Гайды YesYes - идеи для вечера и игры для пар 18+',
  description:
    'Гайды для пар от YesYes - сценарии вечера вдвоём, идеи на 14 февраля, игры на расстоянии и романтичные фанты, в каждом мини-колода из 5 карточек.',
  icons: { icon: [{ url: BASE + '/favicon.svg', type: 'image/svg+xml' }] },
  alternates: { canonical: SITE + '/guides/' },
  openGraph: {
    type: 'website',
    siteName: 'YesYes',
    title: 'Гайды YesYes - идеи для вечера и игры для пар 18+',
    description: 'Гайды для пар от YesYes, в каждом мини-колода из 5 карточек.',
    url: SITE + '/guides/',
    images: ogFor('ru', 'Гайды YesYes', '').images,
  },
  twitter: ogFor('ru', 'Гайды YesYes - идеи для вечера и игры для пар 18+', 'Гайды для пар от YesYes, в каждом мини-колода из 5 карточек.').twitter,
};

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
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
