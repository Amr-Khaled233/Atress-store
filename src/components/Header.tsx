'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import LanguageToggle from '@/components/LanguageToggle';
import { useI18n } from '@/components/LocaleProvider';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import { cn, whatsappLink } from '@/lib/utils';

export type NavCategory = { name: string; slug: string };

type HeaderProps = {
  storeName: string;
  tagline: string;
  categories: NavCategory[];
  whatsappNumber: string;
  whatsappMsg: string;
};

export default function Header({
  storeName,
  tagline,
  categories,
  whatsappNumber,
  whatsappMsg,
}: HeaderProps) {
  const { dict } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const nav = [
    { href: '/', label: dict.nav.home },
    { href: '/categories', label: dict.nav.categories },
    { href: '/products', label: dict.nav.products },
    { href: '/about', label: dict.nav.about },
    { href: '/contact', label: dict.nav.contact },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile drawer on navigation and lock body scroll while it is open.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <>
      {/* Announcement strip */}
      <div className="bg-gunmetal-950 text-silver-300">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[10px] font-medium uppercase tracking-[0.2em]">
          <p className="truncate">{dict.nav.announcement}</p>
          <a
            href={whatsappLink(whatsappNumber, whatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden shrink-0 text-forest-200 transition-colors hover:text-silver-50 sm:block"
          >
            {dict.nav.orderOnWhatsapp}
          </a>
        </div>
      </div>

      <header
        className={cn(
          'sticky top-0 z-40 border-b transition-all duration-300',
          scrolled
            ? 'border-silver-300 bg-silver-50/95 shadow-card backdrop-blur-md dark:border-white/10 dark:bg-gunmetal-950/95'
            : 'border-transparent bg-silver-50 dark:bg-gunmetal-950',
        )}
      >
        <div className="container-page flex h-16 items-center justify-between gap-6 sm:h-20">
          <Logo storeName={storeName} tagline={tagline} compact={scrolled} animate />

          <nav className="hidden items-center gap-8 lg:flex" aria-label={dict.nav.menu}>
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'link-sweep text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors',
                  isActive(item.href)
                    ? 'text-forest-700 after:w-full dark:text-forest-300'
                    : 'text-gunmetal-600 hover:text-gunmetal-900 dark:text-silver-400 dark:hover:text-silver-50',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <Link href="/products" className="hidden btn-primary btn-sm lg:inline-flex">
              {dict.nav.shopNow}
            </Link>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? dict.nav.closeMenu : dict.nav.openMenu}
              aria-expanded={open}
              className="flex h-11 w-11 items-center justify-center border border-silver-400 text-gunmetal-900 transition-colors hover:border-forest-600 hover:text-forest-700 dark:border-white/15 dark:text-silver-100 lg:hidden"
            >
              <span className="sr-only">{dict.nav.menu}</span>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                {open ? (
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                ) : (
                  <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Desktop category bar */}
        {categories.length > 0 ? (
          <div className="hidden border-t border-silver-200 bg-white dark:border-white/10 dark:bg-gunmetal-900 lg:block">
            <div className="container-page flex h-11 items-center gap-7 overflow-x-auto no-scrollbar">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/category/${category.slug}`}
                  className={cn(
                    'whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.16em] transition-colors',
                    pathname === `/category/${category.slug}`
                      ? 'text-forest-700 dark:text-forest-300'
                      : 'text-gunmetal-500 hover:text-forest-700 dark:text-silver-400 dark:hover:text-forest-300',
                  )}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </header>

      {/* Mobile drawer */}
      <div
        className={cn(
          'fixed inset-0 z-50 lg:hidden',
          open ? 'pointer-events-auto' : 'pointer-events-none',
        )}
        aria-hidden={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={cn(
            'absolute inset-0 bg-gunmetal-950/70 transition-opacity duration-300',
            open ? 'opacity-100' : 'opacity-0',
          )}
        />
        <aside
          className={cn(
            'absolute inset-y-0 end-0 flex h-full w-[86%] max-w-sm flex-col bg-forest-deep transition-transform duration-300 ease-out',
            open ? 'translate-x-0' : 'translate-x-full rtl:-translate-x-full',
          )}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <Logo storeName={storeName} tagline={tagline} variant="light" compact />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={dict.nav.closeMenu}
              className="flex h-10 w-10 items-center justify-center text-silver-300 hover:text-white"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-6">
            <nav className="flex flex-col gap-1" aria-label={dict.nav.menu}>
              {nav.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  style={open ? { animationDelay: `${60 + index * 55}ms` } : undefined}
                  className={cn(
                    'border-b border-white/5 py-3 font-display text-lg uppercase tracking-wide transition-colors',
                    open && 'animate-fade-up',
                    isActive(item.href) ? 'text-forest-200' : 'text-silver-100 hover:text-forest-200',
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {categories.length > 0 ? (
              <div className="mt-8">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-silver-500">
                  {dict.nav.shopByCategory}
                </p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <Link
                      key={category.slug}
                      href={`/category/${category.slug}`}
                      className="border border-white/15 px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-silver-200 transition-colors hover:border-forest-200 hover:text-white"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-3 border-t border-white/10 p-5">
            <LanguageToggle variant="light" className="shrink-0" />
            <ThemeToggle variant="light" className="shrink-0" />
            <a
              href={whatsappLink(whatsappNumber, whatsappMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp flex-1"
            >
              <WhatsappGlyph className="h-4 w-4" />
              {dict.nav.chatOnWhatsapp}
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}

export function WhatsappGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.13-.42-2.15-1.33-.8-.71-1.34-1.6-1.5-1.9-.15-.3-.01-.46.14-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.03 1-1.03 2.43 0 1.44 1.05 2.83 1.2 3.02.15.2 2.06 3.15 4.99 4.3.7.3 1.24.48 1.67.61.7.22 1.34.19 1.84.11.56-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
      <path d="M12.04 2C6.6 2 2.18 6.42 2.18 11.86c0 1.74.46 3.44 1.32 4.94L2 22l5.36-1.4a9.82 9.82 0 0 0 4.68 1.19h.01c5.43 0 9.85-4.42 9.85-9.86A9.79 9.79 0 0 0 19 4.86A9.79 9.79 0 0 0 12.04 2Zm0 17.98h-.01a8.16 8.16 0 0 1-4.16-1.14l-.3-.18-3.09.81.83-3.02-.19-.31a8.12 8.12 0 0 1-1.25-4.33c0-4.52 3.68-8.19 8.2-8.19a8.13 8.13 0 0 1 5.79 2.4 8.13 8.13 0 0 1 2.4 5.8c0 4.52-3.68 8.19-8.2 8.19Z" />
    </svg>
  );
}
