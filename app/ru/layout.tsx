import '../globals.css';
import { SITE } from '../../lib/seo';
// Old /ru/ links redirect to the Russian root /
export const metadata = {
  title: 'YesYes - скажите «да» друг другу. Игра для пар 18+',
  robots: { index: false, follow: true },
  alternates: { canonical: SITE + '/' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="ru"><body>{children}</body></html>);
}
