import type { Metadata } from 'next';
import { SITE, ogFor } from '../../../lib/seo';

const title = "YesYes — квест на 14 февраля для пары";
const description = "Романтический квест-подарок на День святого Валентина: карточки, таймер и совпадения желаний.";
const og = ogFor('valentine', title, description);

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: 'website', siteName: 'YesYes', title, description, url: SITE + '/v/valentine/', images: og.images },
  twitter: og.twitter,
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
