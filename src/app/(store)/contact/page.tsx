import type { Metadata } from 'next';

import { WhatsappGlyph } from '@/components/Header';
import PageHeader from '@/components/PageHeader';
import { localized } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import { getSettings } from '@/lib/settings';
import { whatsappLink } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getI18n();
  return { title: dict.contact.title, description: dict.contact.description };
}

export default async function ContactPage() {
  const [settings, { dict, locale }] = await Promise.all([getSettings(), getI18n()]);
  const whatsappMessage = localized(settings.whatsappMsg, settings.whatsappMsgAr, locale);

  const channels = [
    {
      label: dict.contact.whatsapp,
      value: `+${settings.whatsappNumber}`,
      href: whatsappLink(settings.whatsappNumber, whatsappMessage),
      note: dict.contact.whatsappNote,
      external: true,
    },
    settings.phone
      ? {
          label: dict.contact.phone,
          value: settings.phone,
          href: `tel:${settings.phone}`,
          note: dict.contact.phoneNote,
        }
      : null,
    settings.email
      ? {
          label: dict.contact.email,
          value: settings.email,
          href: `mailto:${settings.email}`,
          note: dict.contact.emailNote,
        }
      : null,
    settings.address
      ? {
          label: dict.contact.visit,
          value: localized(settings.address, settings.addressAr, locale),
          href: null,
          note: dict.contact.visitNote,
        }
      : null,
  ].filter((channel): channel is NonNullable<typeof channel> => channel !== null);

  return (
    <>
      <PageHeader
        eyebrow={dict.contact.eyebrow}
        title={localized(settings.contactTitle, settings.contactTitleAr, locale) || dict.contact.title}
        description={
          localized(settings.contactText, settings.contactTextAr, locale) || dict.contact.description
        }
        breadcrumbs={[{ label: dict.breadcrumb.home, href: '/' }, { label: dict.nav.contact }]}
      />

      <section className="container-page py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-8 shadow-card">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1FA855] text-white">
              <WhatsappGlyph className="h-6 w-6" />
            </span>
            <h2 className="mt-6 font-display text-2xl font-bold uppercase tracking-wide">
              {localized(settings.contactCardTitle, settings.contactCardTitleAr, locale) ||
                dict.contact.orderTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gunmetal-600 dark:text-silver-400">
              {localized(settings.contactCardText, settings.contactCardTextAr, locale) ||
                dict.contact.orderText}
            </p>
            <a
              href={whatsappLink(settings.whatsappNumber, whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp mt-7 w-full"
            >
              {dict.contact.startChat}
            </a>
          </div>

          <div>
            <h2 className="font-display text-lg uppercase tracking-[0.16em]">{dict.contact.allChannels}</h2>
            <div className="mt-6 divide-y divide-silver-300 dark:divide-white/10 border-y border-silver-300 dark:border-white/10">
              {channels.map((channel) => (
                <div key={channel.label} className="flex items-start justify-between gap-6 py-5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-silver-600 dark:text-silver-500">
                      {channel.label}
                    </p>
                    {channel.href ? (
                      <a
                        href={channel.href}
                        target={'external' in channel && channel.external ? '_blank' : undefined}
                        rel={'external' in channel && channel.external ? 'noopener noreferrer' : undefined}
                        className="mt-1.5 block text-base font-medium text-gunmetal-900 dark:text-silver-50 transition-colors hover:text-forest-700"
                      >
                        {channel.value}
                      </a>
                    ) : (
                      <p className="mt-1.5 text-base font-medium text-gunmetal-900 dark:text-silver-50">{channel.value}</p>
                    )}
                    <p className="mt-1 text-xs text-gunmetal-500 dark:text-silver-500">{channel.note}</p>
                  </div>
                </div>
              ))}
            </div>

            {(settings.facebook || settings.instagram || settings.tiktok) && (
              <div className="mt-8">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-silver-600 dark:text-silver-500">
                  {dict.contact.followUs}
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {[
                    { label: 'Facebook', href: settings.facebook },
                    { label: 'Instagram', href: settings.instagram },
                    { label: 'TikTok', href: settings.tiktok },
                  ]
                    .filter((social) => social.href)
                    .map((social) => (
                      <a
                        key={social.label}
                        href={social.href as string}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline btn-sm"
                      >
                        {social.label}
                      </a>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
