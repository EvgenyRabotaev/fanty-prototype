import '../globals.css';
import { SITE } from '../../lib/seo';
// Old /ru/ links redirect to the Russian root /
export const metadata = {
  title: 'YesYes - скажите «да» друг другу. Игра для пар 18+',
  robots: { index: false, follow: true },
  alternates: { canonical: SITE + '/' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="ru"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&display=swap" rel="stylesheet" /></head><body>{children}</body></html>);
}
