import './variants.css';
import './modes.css';
import './wave2.css';
import './admin/admin.css';
import type { Metadata, Viewport } from 'next';
import { SITE, BASE } from '../../lib/seo';
import { CookieConsent } from '../../components/CookieConsent';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0e0a12',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE + '/'),
  title: 'YesYes — Site Variants & Geo/VPN Prototype',
  description: 'Interactive landing page variants for YesYes couples game with live Geo + VPN heuristic detection.',
  icons: { icon: [{ url: BASE + '/favicon.svg', type: 'image/svg+xml' }] },
  robots: { index: false, follow: false },
};

export default function VariantsLayout({ children }: { children: React.ReactNode }) {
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
      <body className="v-body">
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
