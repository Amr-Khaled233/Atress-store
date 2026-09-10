'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import LanguageToggle from '@/components/LanguageToggle';
import { useI18n } from '@/components/LocaleProvider';
import { LogoMark } from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import { cn } from '@/lib/utils';

type Props = {
  admin: { name: string; email: string };
  storeName: string;
  logout: () => Promise<void>;
  children: React.ReactNode;
};

const NAV = [
  {
    href: '/admin',
    key: 'dashboard' as const,
    icon: 'M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6v-9h-6v9Zm0-16v5h6V4h-6Z',
    exact: true,
  },
  {
    href: '/admin/products',
    key: 'products' as const,
    icon: 'M4 7l8-4 8 4v10l-8 4-8-4V7Zm0 0l8 4 8-4M12 11v10',
  },
  {
    href: '/admin/categories',
    key: 'categories' as const,
    icon: 'M4 5h7v7H4V5Zm9 0h7v7h-7V5ZM4 14h7v5H4v-5Zm9 0h7v5h-7v-5Z',
  },
  {
    href: '/admin/analytics',
    key: 'analytics' as const,
    icon: 'M4 20V10m5 10V4m5 16v-7m5 7V7',
  },
  {
    href: '/admin/homepage',
    key: 'homepage' as const,
    icon: 'M4 10 12 3l8 7v10H4V10Zm5 10v-6h6v6',
  },
  {
    href: '/admin/pages',
    key: 'pages' as const,
    icon: 'M6 3h9l5 5v13H6V3Zm9 0v5h5M9 12h7M9 16h7',
  },
  {
    href: '/admin/team',
    key: 'admins' as const,
    icon: 'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm11 9v-1a4 4 0 0 0-3-3.9M16 4.1a4 4 0 0 1 0 7.8',
  },
  {
    href: '/admin/settings',
    key: 'settings' as const,
    icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8-3a8 8 0 0 0-.14-1.5l2-1.5-2-3.4-2.3 1a8 8 0 0 0-2.6-1.5L14.5 2h-4l-.46 2.6a8 8 0 0 0-2.6 1.5l-2.3-1-2 3.4 2 1.5A8 8 0 0 0 5 12c0 .5.05 1 .14 1.5l-2 1.5 2 3.4 2.3-1a8 8 0 0 0 2.6 1.5L10.5 22h4l.46-2.6a8 8 0 0 0 2.6-1.5l2.3 1 2-3.4-2-1.5c.09-.5.14-1 .14-1.5Z',
  },
];

export default function AdminShell({ admin, storeName, logout, children }: Props) {
  const { dict } = useI18n();
  const t = dict.admin.nav;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const sidebar = (
    <div className="flex h-full flex-col bg-gunmetal-950">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <LogoMark variant="light" className="h-9 w-9" />
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold uppercase tracking-[0.18em] text-silver-50">
            {storeName}
          </p>
          <p className="text-[9px] uppercase tracking-[0.22em] text-forest-200">{t.adminPanel}</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3" aria-label="Admin">
        <ul className="space-y-1">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  'link-slide flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em]',
                  isActive(item.href, item.exact)
                    ? 'bg-forest-700 text-silver-50'
                    : 'text-silver-400 hover:bg-white/5 hover:text-silver-100',
                )}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d={item.icon} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t[item.key]}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-6 border-t border-white/10 pt-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-silver-400 transition-colors hover:bg-white/5 hover:text-silver-100"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M14 4h6v6M20 4l-8 8M10 6H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t.viewStore}
          </Link>
        </div>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-forest-700 font-display text-sm font-bold text-silver-50">
            {admin.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-silver-100">{admin.name}</p>
            <p className="truncate text-[10px] text-silver-500">{admin.email}</p>
          </div>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="w-full border border-white/15 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-silver-300 transition-colors hover:border-red-500 hover:bg-red-500/10 hover:text-red-300"
          >
            {t.signOut}
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-silver-100 dark:bg-gunmetal-950">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">{sidebar}</aside>

      {/* Mobile sidebar */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-gunmetal-950/70" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72">{sidebar}</aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-silver-300 bg-silver-50/95 px-4 backdrop-blur dark:border-white/10 dark:bg-gunmetal-950/95 sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t.openMenu}
            className="flex h-10 w-10 items-center justify-center border border-silver-400 dark:border-white/15 lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
            </svg>
          </button>

          <p className="flex-1 truncate font-display text-sm uppercase tracking-[0.18em] text-gunmetal-800 dark:text-silver-100">
            {(() => {
              const current = NAV.find((item) => isActive(item.href, item.exact));
              return current ? t[current.key] : t.adminPanel;
            })()}
          </p>

          <LanguageToggle className="h-10" />
          <ThemeToggle className="h-10 w-10" />
          <Link href="/" target="_blank" className="btn-outline btn-sm hidden sm:inline-flex">
            {t.viewStore}
          </Link>
          <Link href="/admin/products/new" className="btn-primary btn-sm">
            {t.addProduct}
          </Link>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
