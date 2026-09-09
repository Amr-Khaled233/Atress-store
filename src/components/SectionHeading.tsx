import Link from 'next/link';

import { cn } from '@/lib/utils';

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  align?: 'left' | 'center';
  className?: string;
  invert?: boolean;
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = 'View all',
  align = 'left',
  className,
  invert = false,
}: Props) {
  return (
    <div
      className={cn(
        'mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        align === 'center' && 'sm:flex-col sm:items-center sm:text-center',
        className,
      )}
    >
      <div className={cn(align === 'center' && 'flex flex-col items-center')}>
        {eyebrow ? (
          <p className={cn('eyebrow', invert && 'text-forest-200')}>{eyebrow}</p>
        ) : null}
        <h2
          className={cn(
            'mt-2 font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl lg:text-4xl',
            invert ? 'text-silver-50' : 'text-gunmetal-900 dark:text-silver-50',
          )}
        >
          {title}
        </h2>
        <div className={cn('mt-4 h-px w-16 bg-gradient-to-r from-gold-500 to-transparent')} />
        {description ? (
          <p
            className={cn(
              'mt-4 max-w-xl text-sm leading-relaxed',
              invert ? 'text-silver-400' : 'text-gunmetal-600 dark:text-silver-400',
            )}
          >
            {description}
          </p>
        ) : null}
      </div>

      {href ? (
        <Link
          href={href}
          className={cn(
            'link-underline shrink-0 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors',
            invert ? 'text-silver-200 hover:text-white' : 'text-forest-700 dark:text-forest-300 hover:text-forest-900',
          )}
        >
          {linkLabel} →
        </Link>
      ) : null}
    </div>
  );
}
