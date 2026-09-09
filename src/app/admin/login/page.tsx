import type { Metadata } from 'next';
import Link from 'next/link';

import LanguageToggle from '@/components/LanguageToggle';
import LoginForm from '@/components/admin/LoginForm';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import { countAdmins } from '@/lib/auth';
import { hasDatabase } from '@/lib/db';
import { getI18n } from '@/lib/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getI18n();
  return { title: dict.admin.login.title, robots: { index: false, follow: false } };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [{ next }, { dict }] = await Promise.all([searchParams, getI18n()]);
  const admins = hasDatabase ? await countAdmins() : -1;
  const t = dict.admin.login;

  return (
    <div className="relative flex min-h-screen flex-col justify-center bg-forest-deep px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Language and theme are reachable before signing in. */}
      <div className="absolute end-4 top-4 z-10 flex items-center gap-2">
        <LanguageToggle variant="light" />
        <ThemeToggle variant="light" />
      </div>

      <div className="relative mx-auto w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo variant="light" href="/" animate />
        </div>

        <div className="border border-silver-300 bg-white p-7 shadow-lift dark:border-white/10 dark:bg-gunmetal-900 sm:p-9">
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide">{t.title}</h1>
          <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">{t.subtitle}</p>

          <div className="mt-7">
            <LoginForm next={next} />
          </div>

          {admins === -1 ? (
            <div className="mt-6 border-s-2 border-gold-500 bg-gold-400/10 px-4 py-3 text-xs leading-relaxed text-gunmetal-700 dark:text-silver-300">
              <strong className="font-semibold">{t.noDatabase}</strong> {t.noDatabaseHint}
            </div>
          ) : admins === 0 ? (
            <div className="mt-6 border-s-2 border-gold-500 bg-gold-400/10 px-4 py-3 text-xs leading-relaxed text-gunmetal-700 dark:text-silver-300">
              <strong className="font-semibold">{t.noAdmin}</strong> {t.noAdminHint}
            </div>
          ) : null}
        </div>

        <p className="mt-6 text-center text-[11px] uppercase tracking-[0.18em] text-silver-500">
          <Link href="/" className="link-slide inline-block transition-colors hover:text-forest-200">
            {t.backToStore}
          </Link>
        </p>
      </div>
    </div>
  );
}
