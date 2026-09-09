import Image from 'next/image';
import Link from 'next/link';

import { localized } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import type { SiteSettings } from '@/lib/settings';
import { whatsappLink } from '@/lib/utils';

type Props = {
  settings: SiteSettings;
  stats?: { products: number; categories: number };
};

export default async function Hero({ settings, stats }: Props) {
  const { dict, locale } = await getI18n();

  return (
    <section className="relative isolate overflow-hidden bg-gunmetal-950">
      {settings.heroImage ? (
        <Image
          src={settings.heroImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="hero-zoom object-cover object-center opacity-80"
        />
      ) : (
        <div className="hero-zoom absolute inset-0 bg-forest-deep" />
      )}

      <div className="absolute inset-0 animate-fade-in bg-hero-veil" />

      {/* Subtle brand grid texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      <div className="container-page relative flex min-h-[560px] flex-col justify-center py-20 sm:min-h-[640px] lg:min-h-[720px]">
        <div className="max-w-2xl">
          <p
            style={{ animationDelay: '80ms' }}
            className="flex animate-fade-up items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-forest-200"
          >
            <span className="rule-draw h-px w-10 bg-gold-500" style={{ animationDelay: '140ms' }} />
            {localized(settings.tagline, settings.taglineAr, locale)}
          </p>

          <h1
            style={{ animationDelay: '260ms' }}
            className="hero-line mt-6 font-display text-4xl font-bold uppercase leading-[1.05] tracking-tight text-silver-50 sm:text-5xl lg:text-6xl xl:text-7xl"
          >
            {localized(settings.heroTitle, settings.heroTitleAr, locale)}
          </h1>

          <p
            style={{ animationDelay: '620ms' }}
            className="mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-silver-300 sm:text-lg"
          >
            {localized(settings.heroSubtitle, settings.heroSubtitleAr, locale)}
          </p>

          <div
            style={{ animationDelay: '760ms' }}
            className="mt-10 flex animate-fade-up flex-col gap-3 sm:flex-row"
          >
            <Link href={settings.heroCtaLink || '/products'} className="btn-primary">
              {localized(settings.heroCtaText, settings.heroCtaTextAr, locale)}
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <a
              href={whatsappLink(
                settings.whatsappNumber,
                localized(settings.whatsappMsg, settings.whatsappMsgAr, locale),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost-light"
            >
              {dict.home.heroAskWhatsapp}
            </a>
          </div>

          {stats && (stats.products > 0 || stats.categories > 0) ? (
            <dl
              style={{ animationDelay: '900ms' }}
              className="mt-14 flex animate-fade-up flex-wrap gap-x-12 gap-y-6 border-t border-white/10 pt-8"
            >
              <div>
                <dt className="text-[10px] uppercase tracking-[0.22em] text-silver-500">{dict.home.statProducts}</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-silver-50">
                  {stats.products}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.22em] text-silver-500">
                  {dict.home.statCollections}
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-silver-50">
                  {stats.categories}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.22em] text-silver-500">{dict.home.statSupport}</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-silver-50">WhatsApp</dd>
              </div>
            </dl>
          ) : null}
        </div>
      </div>

      {/* Scrolling brand marquee */}
      <div className="relative border-t border-white/10 bg-gunmetal-950/60 py-3">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap pl-10">
          {Array.from({ length: 2 }).map((_, group) => (
            <div key={group} className="flex gap-10">
              {dict.home.marquee.map(
                (item) => (
                  <span
                    key={`${group}-${item}`}
                    className="flex items-center gap-10 text-[10px] font-semibold uppercase tracking-[0.28em] text-silver-500"
                  >
                    {item}
                    <span className="h-1 w-1 bg-gold-500" />
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
