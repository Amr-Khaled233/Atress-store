import type { Metadata, Viewport } from 'next';
import { Cairo, Inter, Oswald } from 'next/font/google';

import LocaleProvider from '@/components/LocaleProvider';
import ThemeScript from '@/components/ThemeScript';
import { getI18n } from '@/lib/i18n/server';

import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const oswald = Oswald({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const cairo = Cairo({
  subsets: ['arabic'],
  weight: ['400', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: "ATREES — Men's Fashion & More",
    template: '%s | ATREES',
  },
  description:
    "ATREES — Men's Fashion & More. Premium menswear, curated for the modern gentleman. Browse the collection and order directly on WhatsApp.",
  keywords: [
    'ATREES',
    'men fashion',
    'menswear',
    'shirts',
    'trousers',
    'jackets',
    'ازياء رجالية',
    'ملابس رجالية',
  ],
  openGraph: {
    title: "ATREES — Men's Fashion & More",
    description: 'Premium menswear, curated for the modern gentleman.',
    type: 'website',
    siteName: 'ATREES',
    images: [{ url: '/logo.jpeg', width: 1041, height: 1041, alt: "ATREES — Men's Fashion & More" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0A261B',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, dir } = await getI18n();

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${inter.variable} ${oswald.variable} ${cairo.variable} ${
        locale === 'ar' ? 'font-arabic' : ''
      }`}
    >
      <head>
        <ThemeScript />
      </head>
      <body>
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
