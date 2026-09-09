import Link from 'next/link';

import Logo from '@/components/Logo';
import { getI18n } from '@/lib/i18n/server';

export default async function NotFound() {
  const { dict } = await getI18n();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-forest-deep px-6 text-center">
      <Logo variant="light" href="/" />

      <p className="mt-14 font-display text-6xl font-bold text-forest-200 sm:text-8xl">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold uppercase tracking-wide text-silver-50 sm:text-3xl">
        {dict.notFound.title}
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-silver-400">
        {dict.notFound.text}
      </p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn-primary">
          {dict.common.backToHome}
        </Link>
        <Link href="/products" className="btn-ghost-light">
          {dict.common.browseProducts}
        </Link>
      </div>
    </div>
  );
}
