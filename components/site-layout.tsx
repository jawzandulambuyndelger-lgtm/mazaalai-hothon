import type { Metadata } from 'next';
import { Inter, Montserrat } from 'next/font/google';
import '@/app/globals.css';
import '@/app/redesign.css';
import '@/app/plan-flow.css';
const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' });
const montserrat = Montserrat({ subsets: ['latin', 'cyrillic'], variable: '--font-montserrat', display: 'swap' });
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const baseMetadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: 'Мазаалай хотхон | Тайван амьдрал, үнэ цэнтэй ирээдүй',
  description: 'Улаанбаатар, СХД, 7-р хороо, Баянхошуу орчимд байрлах Мазаалай хотхон. 3 блок, 270 орон сууц, 70% ногоон байгууламж. Хотхонтой 3D орчинд танилцаарай.',
  openGraph: { type: 'website', locale: 'mn_MN', siteName: 'MAZAALAI KHOTKHON', images: [{ url: '/images/main_exterior_aerial_render.webp', width: 596, height: 335, alt: 'Мазаалай хотхоны гадна архитектурын дүрслэл' }] },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};
export default function SiteLayout({ children, locale }: Readonly<{ children: React.ReactNode; locale: 'mn' | 'en' }>) {
  return <html lang={locale} className={`${inter.variable} ${montserrat.variable}`}><body>{children}</body></html>;
}
