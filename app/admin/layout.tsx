import type { Metadata } from 'next';
import { BASE } from '../../lib/seo';

export const metadata: Metadata = {
  title: 'YesYes · Admin',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  icons: { icon: [{ url: BASE + '/favicon.svg', type: 'image/svg+xml' }] },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head><link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&display=swap" rel="stylesheet" /></head><body style={{ margin: 0, background: '#0d0610' }}>{children}</body>
    </html>
  );
}
