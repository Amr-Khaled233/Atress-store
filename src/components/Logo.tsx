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
  /** Plays the entrance animation. Off for repeated marks like the footer. */
  animate?: boolean;
};

/**
 * The ATREES monogram: a mirrored "E" facing a normal "E", the mark from the
 * brand logo, redrawn as vector geometry so it stays crisp at every size and
 * sits cleanly on both the light header and the dark footer.
 *
 * The original artwork lives at `public/logo.jpeg` (used for social sharing).
 */
export function LogoMark({
  className,
  variant = 'dark',
  animate = false,
}: {
  className?: string;
  variant?: 'light' | 'dark';
  animate?: boolean;
}) {
  // Filled via Tailwind so the mark lifts automatically in dark mode instead of
  // sinking into the background. `variant="light"` already sits on a dark
  // surface, so it stays bright in both themes.
  const green =
    variant === 'light' ? 'fill-[#2E8B5F]' : 'fill-[#14532D] dark:fill-[#2E8B5F]';
  const shadow =
    variant === 'light' ? 'fill-[#1B5E3C]' : 'fill-[#0A261B] dark:fill-[#1B5E3C]';

  // One "E": a spine plus three arms. The pair mirrors into the Ǝ E monogram.
  // `order` drives the stagger so the two spines land first, then the arms.
  const bar = (
    x: number,
    y: number,
    w: number,
    h: number,
    key: string,
    tone: string,
    order: number,
  ) => (
    <rect
      key={key}
      x={x}
      y={y}
      width={w}
      height={h}
      className={cn(tone, animate && 'logo-bar')}
      style={animate ? { animationDelay: `${order * 70}ms` } : undefined}
    />
  );

  return (
    <svg viewBox="0 0 64 44" role="img" aria-label="ATREES" className={cn('h-8 w-auto', className)}>
      {/* Ǝ, the mirrored E, with its spine on the right */}
      <g>
        {bar(24, 2, 6, 40, 'l-spine', green, 0)}
        {bar(2, 2, 28, 7, 'l-top', green, 2)}
        {bar(9, 18.5, 21, 7, 'l-mid', shadow, 4)}
        {bar(2, 35, 28, 7, 'l-bottom', green, 3)}
      </g>
      {/* E, with its spine on the left */}
      <g>
        {bar(34, 2, 6, 40, 'r-spine', green, 1)}
        {bar(34, 2, 28, 7, 'r-top', green, 2)}
        {bar(34, 18.5, 21, 7, 'r-mid', shadow, 4)}
        {bar(34, 35, 28, 7, 'r-bottom', green, 3)}
      </g>
    </svg>
  );
}

/** The ATREES wordmark, with the middle "EE" picked out in brand green. */
function Wordmark({
  storeName,
  variant,
  compact,
  animate,
}: {
  storeName: string;
  variant: 'light' | 'dark';
  compact: boolean;
  animate: boolean;
}) {
  const base = variant === 'light' ? 'text-silver-50' : 'text-gunmetal-900 dark:text-silver-50';
  const accent = variant === 'light' ? 'text-forest-300' : 'text-forest-700 dark:text-forest-300';

  const size = compact ? 'text-lg' : 'text-xl sm:text-2xl';
  const shell = cn('font-display font-bold uppercase tracking-brand', size, base);

  // Highlight the "EE" the way the logo does; any other name renders plainly.
  const isAtrees = storeName.toUpperCase() === 'ATREES';
  const letters = isAtrees ? ['A', 'T', 'R', 'E', 'E', 'S'] : [...storeName];

  if (!animate) {
    return (
      <span className={shell}>
        {isAtrees ? (
          <>
            ATR<span className={accent}>EE</span>S
          </>
        ) : (
          storeName
        )}
      </span>
    );
  }

  return (
    <span className={cn(shell, 'logo-word')}>
      {letters.map((letter, index) => (
        <span
          key={`${letter}-${index}`}
          className={cn(
            'logo-letter',
            isAtrees && (index === 3 || index === 4) ? accent : undefined,
          )}
          style={{ animationDelay: `${360 + index * 55}ms` }}
        >
          {letter}
        </span>
      ))}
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
  animate = false,
}: LogoProps) {
  const content = (
    <span className={cn('group inline-flex items-center gap-3', className)}>
      <LogoMark variant={variant} animate={animate} className={compact ? 'h-7' : 'h-9'} />

      <span className="flex flex-col leading-none">
        <Wordmark
          storeName={storeName}
          variant={variant}
          compact={compact}
          animate={animate}
        />

        {!compact && tagline ? (
          <span className="mt-1.5 flex items-center gap-2">
            <span
              className={cn(
                'h-px w-4',
                variant === 'light' ? 'bg-forest-300' : 'bg-forest-700',
                animate && 'rule-draw',
              )}
              style={animate ? { animationDelay: '760ms' } : undefined}
            />
            <span
              className={cn(
                'text-[8px] font-semibold uppercase tracking-[0.2em]',
                variant === 'light' ? 'text-silver-400' : 'text-gunmetal-600 dark:text-silver-400',
                animate && 'animate-fade-in',
              )}
              style={animate ? { animationDelay: '820ms' } : undefined}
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
    <Link href={href} aria-label={`${storeName} home`}>
      {content}
    </Link>
  );
}
