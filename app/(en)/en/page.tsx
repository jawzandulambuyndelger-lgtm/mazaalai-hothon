import type { Metadata } from 'next';
import Website from '@/components/website';
export const metadata: Metadata = {
  title: 'Mazaalai Khotkhon | A peaceful life. A valuable future.',
  description: 'Explore Mazaalai Khotkhon in Ulaanbaatar: three residential blocks, 270 apartments and 70% green landscaping. Discover your next home in the interactive 3D explorer.',
  alternates: { canonical: '/en', languages: { mn: '/', en: '/en' } },
  openGraph: { locale: 'en_US', title: 'Mazaalai Khotkhon', description: 'A peaceful life. A valuable future.', images: ['/images/main_exterior_aerial_render.webp'] },
};
export default function EnglishHomePage() { return <Website locale="en" />; }
