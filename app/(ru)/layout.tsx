import '../globals.css';
import { metaFor, viewport as vp } from '../../lib/seo';
import { CookieConsent } from '../../components/CookieConsent';
// RU-first MVP: root / is the Russian game
export const metadata = metaFor('ru');
export const viewport = vp;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="ru"><body>{children}<CookieConsent /></body></html>);
}
