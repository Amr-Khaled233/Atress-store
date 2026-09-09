import type { Metadata } from 'next';
import Link from 'next/link';

import PageHeader from '@/components/PageHeader';
import { localized } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import { getSettings } from '@/lib/settings';
import { whatsappLink } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getI18n();
  return { title: dict.nav.about, description: dict.about.intro.slice(0, 160) };
}


export default async function AboutPage() {
  const [settings, { dict, locale }] = await Promise.all([getSettings(), getI18n()]);

  return (
    <>
      <PageHeader
        eyebrow={dict.about.eyebrow}
        title={localized(settings.aboutTitle, settings.aboutTitleAr, locale)}
        description={localized(settings.tagline, settings.taglineAr, locale)}
        breadcrumbs={[{ label: dict.breadcrumb.home, href: '/' }, { label: dict.nav.about }]}
      />

      <section className="container-page py-16">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div>
            <p className="text-base leading-relaxed text-gunmetal-700 dark:text-silver-300">
              {localized(settings.aboutText, settings.aboutTextAr, locale)}
            </p>
            <p className="mt-6 text-sm leading-relaxed text-gunmetal-600 dark:text-silver-400">
              {dict.about.intro}
            </p>
            <p className="mt-6 text-sm leading-relaxed text-gunmetal-600 dark:text-silver-400">
              {dict.about.intro2}
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/products" className="btn-primary">
                {dict.common.browseCatalogue}
              </Link>
              <a
                href={whatsappLink(
                settings.whatsappNumber,
                localized(settings.whatsappMsg, settings.whatsappMsgAr, locale),
              )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                {dict.about.talkToUs}
              </a>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {dict.about.pillars.map((pillar) => (
              <div key={pillar.title} className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-6 shadow-card">
                <div className="mb-4 h-px w-8 bg-gold-500" />
                <h3 className="font-display text-sm uppercase tracking-[0.14em]">{pillar.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-gunmetal-600 dark:text-silver-400">{pillar.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-forest-deep">
        <div className="container-page grid gap-8 py-14 sm:grid-cols-3">
          {dict.about.stats.map((item) => (
            <div key={item.value} className="text-center">
              <p className="font-display text-2xl font-bold uppercase tracking-wide text-silver-50 sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-silver-500">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
