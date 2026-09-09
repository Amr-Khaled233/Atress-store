import Link from 'next/link';

import { cn } from '@/lib/utils';

type Props = {
  page: number;
  totalPages: number;
  /** Current query string params, without `page`. */
  searchParams: Record<string, string | string[] | undefined>;
  basePath: string;
};

function buildHref(basePath: string, params: Props['searchParams'], page: number) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === 'page' || value == null) continue;
    query.set(key, Array.isArray(value) ? value[0] : value);
  }
  if (page > 1) query.set('page', String(page));
  const suffix = query.toString();
  return suffix ? `${basePath}?${suffix}` : basePath;
}

/** Compact page window: 1 … 4 5 [6] 7 8 … 20 */
function pageWindow(page: number, totalPages: number) {
  const pages = new Set<number>([1, totalPages, page]);
  for (const offset of [-2, -1, 1, 2]) {
    const candidate = page + offset;
    if (candidate > 1 && candidate < totalPages) pages.add(candidate);
  }
  return [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);
}

export default function Pagination({ page, totalPages, searchParams, basePath }: Props) {
  if (totalPages <= 1) return null;

  const pages = pageWindow(page, totalPages);

  return (
    <nav className="mt-14 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <PageLink
        href={buildHref(basePath, searchParams, page - 1)}
        disabled={page <= 1}
        label="Previous page"
      >
        ←
      </PageLink>

      {pages.map((value, index) => (
        <span key={value} className="flex items-center gap-1.5">
          {index > 0 && value - pages[index - 1] > 1 ? (
            <span className="px-1 text-silver-600 dark:text-silver-500">…</span>
          ) : null}
          <Link
            href={buildHref(basePath, searchParams, value)}
            aria-current={value === page ? 'page' : undefined}
            className={cn(
              'flex h-10 min-w-10 items-center justify-center px-3 text-xs font-semibold transition-colors',
              value === page
                ? 'bg-forest-700 text-silver-50'
                : 'border border-silver-400 text-gunmetal-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-forest-600 hover:text-forest-700 dark:border-white/15 dark:text-silver-300',
            )}
          >
            {value}
          </Link>
        </span>
      ))}

      <PageLink
        href={buildHref(basePath, searchParams, page + 1)}
        disabled={page >= totalPages}
        label="Next page"
      >
        →
      </PageLink>
    </nav>
  );
}

function PageLink({
  href,
  disabled,
  label,
  children,
}: {
  href: string;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <span
        aria-disabled="true"
        className="flex h-10 w-10 items-center justify-center border border-silver-300 dark:border-white/10 text-silver-500"
      >
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      aria-label={label}
      className="icon-btn flex h-10 w-10 items-center justify-center border border-silver-400 text-gunmetal-700 hover:border-forest-600 hover:bg-forest-700 hover:text-silver-50 dark:border-white/15 dark:text-silver-300"
    >
      {children}
    </Link>
  );
}
