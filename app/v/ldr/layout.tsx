import type { Metadata } from 'next';
import { SITE, ogFor } from '../../../lib/seo';

const title = "YesYes — игра для пар на расстоянии";
const description = "Даже если между вами километры: общая комната, карточки и совпадения на двух телефонах.";
const og = ogFor('ldr', title, description);

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: 'website', siteName: 'YesYes', title, description, url: SITE + '/v/ldr/', images: og.images },
  twitter: og.twitter,
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
