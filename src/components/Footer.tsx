import Link from 'next/link';

import Logo from '@/components/Logo';
import { localized } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import type { SiteSettings } from '@/lib/settings';
import { whatsappLink } from '@/lib/utils';

type FooterProps = {
  settings: SiteSettings;
  categories: { name: string; slug: string }[];
};

const SOCIALS = [
  {
    key: 'facebook' as const,
    label: 'Facebook',
    path: 'M13.5 9H16V6h-2.5C11.6 6 10 7.6 10 9.5V11H8v3h2v7h3v-7h2.2l.5-3H13v-1.2c0-.5.2-.8.5-.8Z',
  },
  {
    key: 'instagram' as const,
    label: 'Instagram',
    path: 'M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Zm0 5.6a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4Zm4.3-5.8a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0ZM16 4H8a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4Zm2.8 12a2.8 2.8 0 0 1-2.8 2.8H8A2.8 2.8 0 0 1 5.2 16V8A2.8 2.8 0 0 1 8 5.2h8A2.8 2.8 0 0 1 18.8 8v8Z',
  },
  {
    key: 'tiktok' as const,
    label: 'TikTok',
    path: 'M16.5 3h-2.6v11.2a2.1 2.1 0 1 1-2.1-2.1c.2 0 .4 0 .6.1V9.5a4.7 4.7 0 1 0 4.1 4.7V8.9c.8.6 1.8 1 2.9 1V7.3a3.4 3.4 0 0 1-2.9-3.3V3Z',
  },
];

export default async function Footer({ settings, categories }: FooterProps) {
  const { dict, locale } = await getI18n();
  const year = new Date().getFullYear();
  const socials = SOCIALS.filter((social) => settings[social.key]);

  return (
    <footer className="mt-24 bg-forest-deep text-silver-300">
      <div className="container-page grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo
            storeName={settings.storeName}
            tagline={localized(settings.tagline, settings.taglineAr, locale)}
            variant="light"
          />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-silver-400">
            {localized(settings.aboutText, settings.aboutTextAr, locale)}
          </p>
          {socials.length > 0 ? (
            <div className="mt-6 flex gap-3">
              {socials.map((social) => (
                <a
                  key={social.key}
                  href={String(settings[social.key])}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="icon-btn flex h-10 w-10 items-center justify-center border border-white/15 text-silver-300 hover:border-forest-200 hover:bg-white/5 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          ) : null}
        </div>

        <nav aria-label="Explore">
          <h3 className="mb-5 text-sm tracking-[0.2em] text-silver-50">{dict.footer.explore}</h3>
          <ul className="space-y-3 text-sm">
            {[
              { href: '/', label: dict.nav.home },
              { href: '/categories', label: dict.nav.categories },
              { href: '/products', label: dict.nav.products },
              { href: '/about', label: dict.nav.about },
              { href: '/contact', label: dict.nav.contact },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-slide inline-block text-silver-400 hover:text-forest-200">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Collections">
          <h3 className="mb-5 text-sm tracking-[0.2em] text-silver-50">{dict.footer.collections}</h3>
          {categories.length > 0 ? (
            <ul className="space-y-3 text-sm">
              {categories.slice(0, 6).map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/category/${category.slug}`}
                    className="link-slide inline-block text-silver-400 hover:text-forest-200"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-silver-500">{dict.footer.comingSoon}</p>
          )}
        </nav>

        <div>
          <h3 className="mb-5 text-sm tracking-[0.2em] text-silver-50">{dict.footer.getInTouch}</h3>
          <ul className="space-y-3 text-sm text-silver-400">
            <li>
              <a
                href={whatsappLink(settings.whatsappNumber, settings.whatsappMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-forest-200"
              >
                {dict.contact.whatsapp}: +{settings.whatsappNumber}
              </a>
            </li>
            {settings.phone ? (
              <li>
                <a href={`tel:${settings.phone}`} className="transition-colors hover:text-forest-200">
                  {settings.phone}
                </a>
              </li>
            ) : null}
            {settings.email ? (
              <li>
                <a href={`mailto:${settings.email}`} className="transition-colors hover:text-forest-200">
                  {settings.email}
                </a>
              </li>
            ) : null}
            {settings.address ? (
              <li className="leading-relaxed">
                {localized(settings.address, settings.addressAr, locale)}
              </li>
            ) : null}
          </ul>

          <a
            href={whatsappLink(settings.whatsappNumber, settings.whatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp mt-6 w-full"
          >
            {dict.nav.orderOnWhatsapp}
          </a>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-[11px] uppercase tracking-[0.18em] text-silver-500 sm:flex-row">
          <p>
            © {year} {settings.storeName}. {dict.footer.rights}
          </p>
          <p className="text-silver-600">{dict.footer.catalogueOnly}</p>
        </div>
      </div>
    </footer>
  );
}
