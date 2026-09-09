import Image from 'next/image';
import Link from 'next/link';

import { plural } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import { cn, PLACEHOLDER_IMAGE } from '@/lib/utils';

type Props = {
  name: string;
  slug: string;
  image?: string | null;
  count?: number;
  description?: string | null;
  /** `tall` is used for the hero-adjacent feature tiles on the homepage. */
  size?: 'tall' | 'wide';
  className?: string;
  priority?: boolean;
};

export default async function CategoryCard({
  name,
  slug,
  image,
  count,
  description,
  size = 'tall',
  className,
  priority = false,
}: Props) {
  const { dict, locale } = await getI18n();

  return (
    <Link
      href={`/category/${slug}`}
      className={cn(
        'group relative block overflow-hidden bg-gunmetal-900 hover-lift',
        size === 'tall' ? 'aspect-[3/4]' : 'aspect-[16/9]',
        className,
      )}
    >
      <Image
        src={image || PLACEHOLDER_IMAGE}
        alt={name}
        fill
        priority={priority}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover opacity-90 transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-gunmetal-950 via-gunmetal-950/35 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <div className="mb-3 h-px w-10 bg-gold-500 transition-all duration-500 group-hover:w-20" />
        <h3 className="font-display text-xl font-bold uppercase tracking-wide text-silver-50 sm:text-2xl">
          {name}
        </h3>
        {description ? (
          <p className="mt-1.5 line-clamp-2 max-w-xs text-xs leading-relaxed text-silver-400">
            {description}
          </p>
        ) : null}
        <p className="mt-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-forest-200">
          {typeof count === 'number'
            ? plural(count, dict.common.item, dict.common.items, locale)
            : dict.common.explore}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
          >
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </p>
      </div>
    </Link>
  );
}
