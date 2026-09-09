import { prisma, safeQuery } from './db';

export type SiteSettings = {
  id: string;
  storeName: string;
  tagline: string;
  whatsappNumber: string;
  whatsappMsg: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  facebook: string | null;
  instagram: string | null;
  tiktok: string | null;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string | null;
  heroCtaText: string;
  heroCtaLink: string;
  aboutTitle: string;
  aboutText: string;
  currency: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 'settings',
  storeName: 'ATREES',
  tagline: "Men's Fashion & More",
  whatsappNumber: '201000000000',
  whatsappMsg: 'Hello ATREES 👋 I would like to ask about a product.',
  phone: null,
  email: null,
  address: null,
  facebook: null,
  instagram: null,
  tiktok: null,
  heroTitle: 'Elevate Your Everyday Style',
  heroSubtitle: 'Premium menswear, curated for the modern gentleman.',
  heroImage: null,
  heroCtaText: 'Shop the Collection',
  heroCtaLink: '/products',
  aboutTitle: 'Crafted for the Modern Man',
  aboutText:
    'ATREES brings together timeless tailoring and contemporary streetwear — pieces built from honest fabrics, cut to fit, and made to last well beyond the season.',
  currency: 'EGP',
};

/** Reads the singleton settings row, creating it on first access. */
export async function getSettings(): Promise<SiteSettings> {
  const settings = await safeQuery(async () => {
    const existing = await prisma.settings.findUnique({ where: { id: 'settings' } });
    if (existing) return existing;
    return prisma.settings.create({ data: { id: 'settings' } });
  }, null);

  if (!settings) return DEFAULT_SETTINGS;

  return { ...DEFAULT_SETTINGS, ...settings } as SiteSettings;
}
