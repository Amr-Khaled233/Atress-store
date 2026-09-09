import type { Metadata } from 'next';

import { WhatsappGlyph } from '@/components/Header';
import PageHeader from '@/components/PageHeader';
import { getSettings } from '@/lib/settings';
import { whatsappLink } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Reach ATREES on WhatsApp, phone or email — we answer fast.',
};

export default async function ContactPage() {
  const settings = await getSettings();

  const channels = [
    {
      label: 'WhatsApp',
      value: `+${settings.whatsappNumber}`,
      href: whatsappLink(settings.whatsappNumber, settings.whatsappMsg),
      note: 'Fastest reply — ask about any product',
      external: true,
    },
    settings.phone
      ? { label: 'Phone', value: settings.phone, href: `tel:${settings.phone}`, note: 'Call us during working hours' }
      : null,
    settings.email
      ? { label: 'Email', value: settings.email, href: `mailto:${settings.email}`, note: 'For wholesale and partnerships' }
      : null,
    settings.address
      ? { label: 'Visit us', value: settings.address, href: null, note: 'Come see the pieces in person' }
      : null,
  ].filter((channel): channel is NonNullable<typeof channel> => channel !== null);

  return (
    <>
      <PageHeader
        eyebrow="Get in touch"
        title="Contact Us"
        description="We do not run a checkout — every order starts with a conversation."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
      />

      <section className="container-page py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="border border-silver-300 bg-white p-8 shadow-card">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1FA855] text-white">
              <WhatsappGlyph className="h-6 w-6" />
            </span>
            <h2 className="mt-6 font-display text-2xl font-bold uppercase tracking-wide">
              Order on WhatsApp
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gunmetal-600">
              Send us the product you are interested in and we will confirm availability, size and
              delivery in minutes. No account, no cart, no checkout forms.
            </p>
            <a
              href={whatsappLink(settings.whatsappNumber, settings.whatsappMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp mt-7 w-full"
            >
              Start a chat
            </a>
          </div>

          <div>
            <h2 className="font-display text-lg uppercase tracking-[0.16em]">All channels</h2>
            <div className="mt-6 divide-y divide-silver-300 border-y border-silver-300">
              {channels.map((channel) => (
                <div key={channel.label} className="flex items-start justify-between gap-6 py-5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-silver-600">
                      {channel.label}
                    </p>
                    {channel.href ? (
                      <a
                        href={channel.href}
                        target={'external' in channel && channel.external ? '_blank' : undefined}
                        rel={'external' in channel && channel.external ? 'noopener noreferrer' : undefined}
                        className="mt-1.5 block text-base font-medium text-gunmetal-900 transition-colors hover:text-forest-700"
                      >
                        {channel.value}
                      </a>
                    ) : (
                      <p className="mt-1.5 text-base font-medium text-gunmetal-900">{channel.value}</p>
                    )}
                    <p className="mt-1 text-xs text-gunmetal-500">{channel.note}</p>
                  </div>
                </div>
              ))}
            </div>

            {(settings.facebook || settings.instagram || settings.tiktok) && (
              <div className="mt-8">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-silver-600">
                  Follow us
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
