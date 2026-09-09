import type { Metadata } from 'next';
import Link from 'next/link';

import PageHeader from '@/components/PageHeader';
import { getSettings } from '@/lib/settings';
import { whatsappLink } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us',
  description: "The story behind ATREES — Men's Fashion & More.",
};

const PILLARS = [
  {
    title: 'Fit First',
    text: 'Cuts developed on real bodies, not mannequins. Sharp shoulders, clean drape, no guesswork.',
  },
  {
    title: 'Honest Fabrics',
    text: 'Long-staple cottons, structured wool blends and denim that softens instead of wearing out.',
  },
  {
    title: 'Considered Detail',
    text: 'Reinforced seams, matched buttons, finished edges — the parts you only notice after a year.',
  },
  {
    title: 'Direct Service',
    text: 'One conversation on WhatsApp replaces carts, accounts and forms. Ask, confirm, done.',
  },
];

export default async function AboutPage() {
  const settings = await getSettings();

  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title={settings.aboutTitle}
        description={settings.tagline}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'About' }]}
      />

      <section className="container-page py-16">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div>
            <p className="text-base leading-relaxed text-gunmetal-700">{settings.aboutText}</p>
            <p className="mt-6 text-sm leading-relaxed text-gunmetal-600">
              {settings.storeName} started with a simple frustration: menswear that either looked
              good and fell apart, or lasted forever and looked like nothing at all. We build the
              middle ground — pieces you reach for on a Monday morning and still trust on a Friday
              night. Everything in this catalogue is selected by hand, checked in person, and priced
              without the retail theatre.
            </p>
            <p className="mt-6 text-sm leading-relaxed text-gunmetal-600">
              We keep the shopping part deliberately human. Browse the collection here, then message
              us on WhatsApp and talk to an actual person about sizing, colours and delivery.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/products" className="btn-primary">
                Browse the catalogue
              </Link>
              <a
                href={whatsappLink(settings.whatsappNumber, settings.whatsappMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                Talk to us
              </a>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {PILLARS.map((pillar) => (
              <div key={pillar.title} className="border border-silver-300 bg-white p-6 shadow-card">
                <div className="mb-4 h-px w-8 bg-gold-500" />
                <h3 className="font-display text-sm uppercase tracking-[0.14em]">{pillar.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-gunmetal-600">{pillar.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-forest-deep">
        <div className="container-page grid gap-8 py-14 sm:grid-cols-3">
          {[
            { value: 'Curated', label: 'Every piece hand-picked' },
            { value: 'Premium', label: 'Fabrics built to last' },
            { value: 'Direct', label: 'Ordering over WhatsApp' },
          ].map((item) => (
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
