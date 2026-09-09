import { prisma, safeQuery } from './db';

export type SiteSettings = {
  id: string;
  storeName: string;
  tagline: string;
  taglineAr: string | null;
  whatsappNumber: string;
  whatsappCountry: string;
  whatsappMsg: string;
  whatsappMsgAr: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  addressAr: string | null;
  facebook: string | null;
  instagram: string | null;
  tiktok: string | null;
  heroTitle: string;
  heroTitleAr: string | null;
  heroSubtitle: string;
  heroSubtitleAr: string | null;
  heroImage: string | null;
  heroCtaText: string;
  heroCtaTextAr: string | null;
  heroCtaLink: string;
  aboutTitle: string;
  aboutTitleAr: string | null;
  aboutText: string;
  aboutTextAr: string | null;
  currency: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 'settings',
  storeName: 'ATREES',
  tagline: "Men's Fashion & More",
  taglineAr: 'أزياء رجالية وأكثر',
  whatsappNumber: '201000000000',
  whatsappCountry: '20',
  whatsappMsg: 'Hello ATREES 👋 I would like to ask about a product.',
  whatsappMsgAr: 'مرحباً ATREES 👋 حابب أسأل عن منتج.',
  phone: null,
  email: null,
  address: null,
  addressAr: null,
  facebook: null,
  instagram: null,
  tiktok: null,
  heroTitle: 'Elevate Your Everyday Style',
  heroTitleAr: 'ارتقِ بأناقتك اليومية',
  heroSubtitle: 'Premium menswear, curated for the modern gentleman.',
  heroSubtitleAr: 'أزياء رجالية فاخرة مختارة بعناية للرجل العصري.',
  heroImage: null,
  heroCtaText: 'Shop the Collection',
  heroCtaTextAr: 'تسوق المجموعة',
  heroCtaLink: '/products',
  aboutTitle: 'Crafted for the Modern Man',
  aboutTitleAr: 'مصنوعة للرجل العصري',
  aboutText:
    'ATREES brings together timeless tailoring and contemporary streetwear, with pieces built from honest fabrics, cut to fit, and made to last well beyond the season.',
  aboutTextAr:
    'ATREES بتجمع بين الأناقة الكلاسيكية وروح الستريت وير العصرية، بقطع من خامات صادقة، وقصّات مضبوطة، ومصنوعة لتدوم أكثر من موسم.',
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
