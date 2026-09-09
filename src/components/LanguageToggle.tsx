'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

import { useI18n } from '@/components/LocaleProvider';
import { LOCALE_COOKIE, LOCALE_META, type Locale } from '@/lib/i18n/dictionaries';
import { cn } from '@/lib/utils';

/**
 * Switches the site between English and Arabic.
 *
 * The choice is stored in a cookie so the server renders the right language
 * (and the right text direction) on the very next request — no flash of the
 * wrong language, and it survives a reload.
 */
export default function LanguageToggle({
  className,
  variant = 'dark',
}: {
  className?: string;
  /** `light` = sits on a dark surface. */
  variant?: 'light' | 'dark';
}) {
  const { locale } = useI18n();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const next: Locale = locale === 'ar' ? 'en' : 'ar';

  const switchTo = () => {
    // One year, site-wide.
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
    document.documentElement.dir = LOCALE_META[next].dir;
    startTransition(() => router.refresh());
  };

  return (
    <button
      type="button"
      onClick={switchTo}
      disabled={isPending}
      aria-label={`Switch language to ${LOCALE_META[next].label}`}
      title={LOCALE_META[next].label}
      className={cn(
        'flex h-11 min-w-11 items-center justify-center gap-1.5 border px-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors disabled:opacity-60',
        variant === 'light'
          ? 'border-white/15 text-silver-300 hover:border-forest-300 hover:text-white'
          : 'border-silver-400 text-gunmetal-700 hover:border-forest-600 hover:text-forest-700 dark:border-white/15 dark:text-silver-300 dark:hover:border-forest-300 dark:hover:text-white',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18" />
      </svg>
      <span className={next === 'ar' ? 'font-arabic' : undefined}>{LOCALE_META[next].short}</span>
    </button>
  );
}
