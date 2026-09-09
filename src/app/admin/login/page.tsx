import type { Metadata } from 'next';
import Link from 'next/link';

import LoginForm from '@/components/admin/LoginForm';
import Logo from '@/components/Logo';
import { countAdmins } from '@/lib/auth';
import { hasDatabase } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin sign in',
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const admins = hasDatabase ? await countAdmins() : -1;

  return (
    <div className="flex min-h-screen flex-col justify-center bg-forest-deep px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative mx-auto w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo variant="light" href="/" animate />
        </div>

        <div className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-7 shadow-lift sm:p-9">
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide">Admin sign in</h1>
          <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
            Sign in to manage products, categories and analytics.
          </p>

          <div className="mt-7">
            <LoginForm next={next} />
          </div>

          {admins === -1 ? (
            <div className="mt-6 border-l-2 border-gold-500 bg-gold-400/10 px-4 py-3 text-xs leading-relaxed text-gunmetal-700 dark:text-silver-300">
              <strong className="font-semibold">Database not connected.</strong> Add{' '}
              <code className="bg-silver-200 dark:bg-gunmetal-800 px-1">DATABASE_URL</code> to your environment, then run{' '}
              <code className="bg-silver-200 dark:bg-gunmetal-800 px-1">npm run db:push</code> and{' '}
              <code className="bg-silver-200 dark:bg-gunmetal-800 px-1">npm run db:seed</code>.
            </div>
          ) : admins === 0 ? (
            <div className="mt-6 border-l-2 border-gold-500 bg-gold-400/10 px-4 py-3 text-xs leading-relaxed text-gunmetal-700 dark:text-silver-300">
              <strong className="font-semibold">No admin account yet.</strong> Run{' '}
              <code className="bg-silver-200 dark:bg-gunmetal-800 px-1">npm run db:seed</code> to create the first admin
              from <code className="bg-silver-200 dark:bg-gunmetal-800 px-1">ADMIN_EMAIL</code> /{' '}
              <code className="bg-silver-200 dark:bg-gunmetal-800 px-1">ADMIN_PASSWORD</code>.
            </div>
          ) : null}
        </div>

        <p className="mt-6 text-center text-[11px] uppercase tracking-[0.18em] text-silver-500">
          <Link href="/" className="transition-colors hover:text-forest-200">
            ← Back to store
          </Link>
        </p>
      </div>
    </div>
  );
}
