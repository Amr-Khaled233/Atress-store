import Image from 'next/image';
import Link from 'next/link';

import CategoryCard from '@/components/CategoryCard';
import EmptyState from '@/components/EmptyState';
import Hero from '@/components/Hero';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { prisma, safeQuery } from '@/lib/db';
import {
  getActiveBanners,
  getFeaturedCategories,
  getFeaturedProducts,
  getNewArrivals,
} from '@/lib/queries';
import { localized } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import { getSettings } from '@/lib/settings';
import { whatsappLink } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const VALUE_ICONS = [
  'M12 3l2.4 5.6L20 10l-4.4 3.8L16.8 20 12 17l-4.8 3 1.2-6.2L4 10l5.6-1.4L12 3Z',
  'M4 7l8-4 8 4v10l-8 4-8-4V7Z',
  'M21 15a4 4 0 0 1-4 4H8l-5 3V6a3 3 0 0 1 3-3h11a4 4 0 0 1 4 4v8Z',
  'M3 7h11v8H3V7Zm11 3h4l3 3v2h-7v-5Z',
];

export default async function HomePage() {
  const [settings, featuredCategories, featuredProducts, newArrivals, banners, counts, i18n] =
    await Promise.all([
      getSettings(),
      getFeaturedCategories(6),
      getFeaturedProducts(8),
      getNewArrivals(8),
      getActiveBanners(),
      safeQuery(
        async () => ({
          products: await prisma.product.count(),
          categories: await prisma.category.count(),
        }),
        { products: 0, categories: 0 },
      ),
      getI18n(),
    ]);

  const { dict, locale } = i18n;

  // The dashboard can replace these four points entirely.
  const valueProps = settings.homeFeatures
    ? settings.homeFeatures.map((feature) => ({
        title: localized(feature.title, feature.titleAr, locale),
        text: localized(feature.text, feature.textAr, locale),
      }))
    : [
        { title: dict.home.valueProps.curatedTitle, text: dict.home.valueProps.curatedText },
        { title: dict.home.valueProps.fabricsTitle, text: dict.home.valueProps.fabricsText },
        { title: dict.home.valueProps.whatsappTitle, text: dict.home.valueProps.whatsappText },
        { title: dict.home.valueProps.deliveryTitle, text: dict.home.valueProps.deliveryText },
      ];

  // Fall back to the newest arrivals when nothing has been marked as featured.
  const showcase = featuredProducts.length > 0 ? featuredProducts : newArrivals;
  const mostViewed = [...newArrivals].sort((a, b) => b.views - a.views).slice(0, 4);
  const isEmpty = counts.products === 0 && counts.categories === 0;

  return (
    <>
      <Hero settings={settings} stats={counts} />

      {/* Value props */}
      <section className="border-b border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900">
        <div className="container-page grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {valueProps.map((prop, index) => (
            <Reveal key={prop.title} delay={index * 90} className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-forest-200 dark:border-forest-700 bg-forest-50 dark:bg-forest-900/40 text-forest-700 dark:text-forest-300">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d={VALUE_ICONS[index % VALUE_ICONS.length]} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-sm uppercase tracking-[0.14em]">{prop.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gunmetal-600 dark:text-silver-400">{prop.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {isEmpty ? (
        <section className="container-page py-20">
          <EmptyState
            title={dict.home.emptyTitle}
            description={dict.home.emptyText}
            actionHref="/admin"
            actionLabel={dict.home.emptyAction}
          />
        </section>
      ) : null}

      {/* Categories */}
      {featuredCategories.length > 0 ? (
        <section className="container-page py-20">
          <SectionHeading
            eyebrow={dict.home.categoriesEyebrow}
            title={dict.home.categoriesTitle}
            description={dict.home.categoriesText}
            href="/categories"
            linkLabel={dict.home.allCategories}
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCategories.map((category, index) => (
              <Reveal key={category.id} delay={index * 90}>
                <CategoryCard
                  name={localized(category.name, category.nameAr, locale)}
                  slug={category.slug}
                  image={category.image}
                  description={localized(category.description, category.descriptionAr, locale)}
                  count={category._count.products}
                  priority={index < 3}
                />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* Featured products */}
      {showcase.length > 0 ? (
        <section className="border-y border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900">
          <div className="container-page py-20">
            <SectionHeading
              eyebrow={
                featuredProducts.length > 0 ? dict.home.featuredEyebrow : dict.home.newEyebrow
              }
              title={featuredProducts.length > 0 ? dict.home.featuredTitle : dict.home.newTitle}
              description={dict.home.featuredText}
              href="/products"
            />
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
              {showcase.slice(0, 8).map((product, index) => (
                <Reveal key={product.id} delay={(index % 4) * 80}>
                  <ProductCard product={product} priority={index < 4} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Promo banners */}
      {banners.length > 0 ? (
        <section className="container-page py-20">
          <div className="grid gap-5 lg:grid-cols-2">
            {banners.slice(0, 2).map((banner) => (
              <Link
                key={banner.id}
                href={banner.link || '/products'}
                className="group relative block aspect-[16/9] overflow-hidden bg-gunmetal-900"
              >
                <Image
                  src={banner.image}
                  alt={localized(banner.title, banner.titleAr, locale)}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-gunmetal-950/85 via-gunmetal-950/40 to-transparent" />
                <div className="absolute inset-y-0 left-0 flex max-w-sm flex-col justify-center p-8">
                  <h3 className="font-display text-2xl font-bold uppercase text-silver-50 sm:text-3xl">
                    {localized(banner.title, banner.titleAr, locale)}
                  </h3>
                  {banner.subtitle ? (
                    <p className="mt-3 text-sm text-silver-300">
                      {localized(banner.subtitle, banner.subtitleAr, locale)}
                    </p>
                  ) : null}
                  <span className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-forest-200">
                    {dict.common.discover}
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Trending / most viewed */}
      {mostViewed.length > 0 && mostViewed[0].views > 0 ? (
        <section className="container-page pb-20">
          <SectionHeading
            eyebrow={dict.home.trendingEyebrow}
            title={dict.home.trendingTitle}
            href="/products?sort=popular"
            linkLabel={dict.home.trendingLink}
          />
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {mostViewed.map((product, index) => (
              <Reveal key={product.id} delay={index * 80}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* About + WhatsApp CTA */}
      <section className="bg-forest-deep">
        <div className="container-page grid gap-12 py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              eyebrow={dict.home.aboutEyebrow}
              title={localized(settings.aboutTitle, settings.aboutTitleAr, locale)}
              invert
              className="mb-6"
            />
            <p className="max-w-xl text-sm leading-relaxed text-silver-400 sm:text-base">
              {localized(settings.aboutText, settings.aboutTextAr, locale)}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/products" className="btn-primary">
                {dict.common.browseCatalogue}
              </Link>
              <Link href="/about" className="btn-ghost-light">
                {dict.home.ourStory}
              </Link>
            </div>
          </div>

          <div className="border border-white/12 bg-white/[0.04] p-8 backdrop-blur sm:p-10">
            <p className="eyebrow text-forest-200">{dict.home.helpEyebrow}</p>
            <h3 className="mt-3 font-display text-2xl font-bold uppercase text-silver-50 sm:text-3xl">
              {dict.home.helpTitle}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-silver-400">{dict.home.helpText}</p>
            <a
              href={whatsappLink(
                settings.whatsappNumber,
                localized(settings.whatsappMsg, settings.whatsappMsgAr, locale),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp mt-8 w-full sm:w-auto"
            >
              {dict.home.startChat} · +{settings.whatsappNumber}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
