import { prisma, safeQuery } from './db';

/** A repeatable block of page copy, stored bilingually. */
export type Pillar = { title: string; titleAr: string; text: string; textAr: string };
export type Stat = { value: string; valueAr: string; label: string; labelAr: string };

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

  aboutIntro: string | null;
  aboutIntroAr: string | null;
  aboutIntro2: string | null;
  aboutIntro2Ar: string | null;
  aboutPillars: Pillar[] | null;
  aboutStats: Stat[] | null;

  contactTitle: string | null;
  contactTitleAr: string | null;
  contactText: string | null;
  contactTextAr: string | null;
  contactCardTitle: string | null;
  contactCardTitleAr: string | null;
  contactCardText: string | null;
  contactCardTextAr: string | null;

  homeFeatures: Pillar[] | null;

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
  aboutIntro: null,
  aboutIntroAr: null,
  aboutIntro2: null,
  aboutIntro2Ar: null,
  aboutPillars: null,
  aboutStats: null,
  contactTitle: null,
  contactTitleAr: null,
  contactText: null,
  contactTextAr: null,
  contactCardTitle: null,
  contactCardTitleAr: null,
  contactCardText: null,
  contactCardTextAr: null,
  homeFeatures: null,
  currency: 'EGP',
};

/**
 * Page copy comes back from Postgres as loose JSON. Anything that is not a
 * well-formed list of blocks is treated as "not set", so a bad value falls back
 * to the built-in wording rather than breaking the page.
 */
function readBlocks<T extends Record<string, string>>(value: unknown, keys: (keyof T)[]): T[] | null {
  if (!Array.isArray(value)) return null;

  const rows = value
    .filter((row): row is Record<string, unknown> => typeof row === 'object' && row !== null)
    .map((row) => {
      const out = {} as T;
      for (const key of keys) out[key] = String(row[key as string] ?? '') as T[keyof T];
      return out;
    })
    // A block with nothing in it would render as an empty card.
    .filter((row) => keys.some((key) => String(row[key]).trim() !== ''));

  return rows.length > 0 ? rows : null;
}

export const PILLAR_KEYS = ['title', 'titleAr', 'text', 'textAr'] as const;
export const STAT_KEYS = ['value', 'valueAr', 'label', 'labelAr'] as const;

/** Reads the singleton settings row, creating it on first access. */
export async function getSettings(): Promise<SiteSettings> {
  const settings = await safeQuery(async () => {
    const existing = await prisma.settings.findUnique({ where: { id: 'settings' } });
    if (existing) return existing;
    return prisma.settings.create({ data: { id: 'settings' } });
  }, null);

  if (!settings) return DEFAULT_SETTINGS;

  return {
    ...DEFAULT_SETTINGS,
    ...settings,
    aboutPillars: readBlocks<Pillar>(settings.aboutPillars, [...PILLAR_KEYS]),
    aboutStats: readBlocks<Stat>(settings.aboutStats, [...STAT_KEYS]),
    homeFeatures: readBlocks<Pillar>(settings.homeFeatures, [...PILLAR_KEYS]),
  } as SiteSettings;
}
