import '../globals.css';
import { metaFor, viewport as vp } from '../../lib/seo';
import { CookieConsent } from '../../components/CookieConsent';
export const metadata = metaFor('en');
export const viewport = vp;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}<CookieConsent /></body></html>);
}
