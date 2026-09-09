import Link from 'next/link';

import { cn } from '@/lib/utils';

type LogoProps = {
  /** `light` for dark backgrounds, `dark` for light backgrounds. */
  variant?: 'light' | 'dark';
  className?: string;
  tagline?: string;
  storeName?: string;
  href?: string | null;
  compact?: boolean;
};

/**
 * The ATREES monogram: a mirrored "E" facing a normal "E" — the mark from the
 * brand logo, redrawn as vector geometry so it stays crisp at every size and
 * sits cleanly on both the light header and the dark footer.
 *
 * The original artwork lives at `public/logo.jpeg` (used for social sharing).
 */
export function LogoMark({
  className,
  variant = 'dark',
}: {
  className?: string;
  variant?: 'light' | 'dark';
}) {
  // Green reads well on both grounds; it lifts slightly on dark backgrounds.
  const green = variant === 'light' ? '#2E8B5F' : '#14532D';
  const shadow = variant === 'light' ? '#1B5E3C' : '#0A261B';

  // One "E": a spine plus three arms. `flip` mirrors it into the Ǝ.
  const bar = (x: number, y: number, w: number, h: number, key: string, fill: string) => (
    <rect key={key} x={x} y={y} width={w} height={h} fill={fill} />
  );

  return (
    <svg viewBox="0 0 64 44" role="img" aria-label="ATREES" className={cn('h-8 w-auto', className)}>
      {/* Ǝ — mirrored E, spine on the right */}
      <g>
        {bar(24, 2, 6, 40, 'l-spine', green)}
        {bar(2, 2, 28, 7, 'l-top', green)}
        {bar(9, 18.5, 21, 7, 'l-mid', shadow)}
        {bar(2, 35, 28, 7, 'l-bottom', green)}
      </g>
      {/* E — spine on the left */}
      <g>
        {bar(34, 2, 6, 40, 'r-spine', green)}
        {bar(34, 2, 28, 7, 'r-top', green)}
        {bar(34, 18.5, 21, 7, 'r-mid', shadow)}
        {bar(34, 35, 28, 7, 'r-bottom', green)}
      </g>
    </svg>
  );
}

/** The ATREES wordmark, with the middle "EE" picked out in brand green. */
function Wordmark({
  storeName,
  variant,
  compact,
}: {
  storeName: string;
  variant: 'light' | 'dark';
  compact: boolean;
}) {
  const base = variant === 'light' ? 'text-silver-50' : 'text-gunmetal-900';
  const accent = variant === 'light' ? 'text-forest-300' : 'text-forest-700';

  // Highlight the "EE" the way the logo does; any other name renders plainly.
  if (storeName.toUpperCase() === 'ATREES') {
    return (
      <span
        className={cn(
          'font-display font-bold uppercase tracking-brand',
          compact ? 'text-lg' : 'text-xl sm:text-2xl',
          base,
        )}
      >
        ATR<span className={accent}>EE</span>S
      </span>
    );
  }

  return (
    <span
      className={cn(
        'font-display font-bold uppercase tracking-brand',
        compact ? 'text-lg' : 'text-xl sm:text-2xl',
        base,
      )}
    >
      {storeName}
    </span>
  );
}

export default function Logo({
  variant = 'dark',
  className,
  tagline = "Men's Fashion & More",
  storeName = 'ATREES',
  href = '/',
  compact = false,
}: LogoProps) {
  const content = (
    <span className={cn('group inline-flex items-center gap-3', className)}>
      <LogoMark variant={variant} className={compact ? 'h-7' : 'h-9'} />

      <span className="flex flex-col leading-none">
        <Wordmark storeName={storeName} variant={variant} compact={compact} />

        {!compact && tagline ? (
          <span className="mt-1.5 flex items-center gap-2">
            <span
              className={cn(
                'h-px w-4',
                variant === 'light' ? 'bg-forest-300' : 'bg-forest-700',
              )}
            />
            <span
              className={cn(
                'text-[8px] font-semibold uppercase tracking-[0.2em]',
                variant === 'light' ? 'text-silver-400' : 'text-gunmetal-600',
              )}
            >
              {tagline}
            </span>
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label={`${storeName} — home`}>
      {content}
    </Link>
  );
}
