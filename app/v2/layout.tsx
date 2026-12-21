import './v2.css';
import type { Metadata, Viewport } from 'next';
import { SITE, BASE } from '../../lib/seo';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#09050c',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE + '/'),
  title: 'YesYes v2 — Фанты для пар · Премиум-издание 18+',
  description:
    'Чувственная игра-фанты для двоих: плавная шкала накала, имена партнёров, встроенный таймер заданий и более 440 карточек без пошлости.',
  icons: { icon: [{ url: BASE + '/favicon.svg', type: 'image/svg+xml' }] },
};

export default function V2Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="v2-body">{children}</body>
    </html>
  );
}
