import type { Metadata } from 'next';
import { SITE, ogFor } from '../../../lib/seo';

const title = "YesYes — подарок-квест с восковой печатью";
const description = "Соберите подарок-квест из ваших воспоминаний и отправьте партнёру одной ссылкой.";
const og = ogFor('valentine', title, description);

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: 'website', siteName: 'YesYes', title, description, url: SITE + '/v/gift/', images: og.images },
  twitter: og.twitter,
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
