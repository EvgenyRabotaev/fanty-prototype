import '../globals.css';
import { metaFor, viewport as vp } from '../../lib/seo';
import Script from 'next/script';
import { CookieConsent } from '../../components/CookieConsent';
// RU-first MVP: root / is the Russian game
export const metadata = metaFor('ru');
export const viewport = vp;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="ru"><head><Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" /></head><body>{children}<CookieConsent /></body></html>);
}
