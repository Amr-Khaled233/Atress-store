import Link from 'next/link';

import Logo from '@/components/Logo';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-forest-deep px-6 text-center">
      <Logo variant="light" href="/" />

      <p className="mt-14 font-display text-6xl font-bold text-forest-200 sm:text-8xl">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold uppercase tracking-wide text-silver-50 sm:text-3xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-silver-400">
        The page you are looking for has moved, sold out, or never existed. Let&apos;s get you back
        to the collection.
      </p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn-primary">
          Back to home
        </Link>
        <Link href="/products" className="btn-ghost-light">
          Browse products
        </Link>
      </div>
    </div>
  );
}
