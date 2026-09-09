'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';

import { useI18n } from '@/components/LocaleProvider';
import { cn } from '@/lib/utils';

export type FilterCategory = { name: string; slug: string; count?: number };

type Props = {
  categories: FilterCategory[];
  priceRange: { min: number; max: number };
  /** Fixed category page — hides the category selector. */
  lockedCategory?: string;
  total: number;
};

export default function ProductFilters({ categories, priceRange, lockedCategory, total }: Props) {
  const { dict } = useI18n();
  const router = useRouter();

  const sorts = [
    { value: 'newest', label: dict.filters.sorts.newest },
    { value: 'price-asc', label: dict.filters.sorts.priceAsc },
    { value: 'price-desc', label: dict.filters.sorts.priceDesc },
    { value: 'popular', label: dict.filters.sorts.popular },
  ];
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [openMobile, setOpenMobile] = useState(false);

  const [minPrice, setMinPrice] = useState(params.get('min') ?? '');
  const [maxPrice, setMaxPrice] = useState(params.get('max') ?? '');
  const [search, setSearch] = useState(params.get('q') ?? '');

  const activeCategory = lockedCategory ?? params.get('category') ?? '';
  const activeSort = params.get('sort') ?? 'newest';
  const inStockOnly = params.get('stock') === '1';

  // Keep local inputs in sync when the URL changes (back/forward, reset).
  useEffect(() => {
    setMinPrice(params.get('min') ?? '');
    setMaxPrice(params.get('max') ?? '');
    setSearch(params.get('q') ?? '');
  }, [params]);

  const push = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    }
    next.delete('page'); // any filter change returns to page 1
    const query = next.toString();
    startTransition(() => router.push(query ? `?${query}` : '?', { scroll: false }));
  };

  const activeCount =
    (activeCategory && !lockedCategory ? 1 : 0) +
    (params.get('min') ? 1 : 0) +
    (params.get('max') ? 1 : 0) +
    (params.get('q') ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const body = (
    <div className="space-y-8">
      {/* Search */}
      <div>
        <label htmlFor="filter-search" className="label">
          {dict.filters.search}
        </label>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            push({ q: search.trim() || null });
          }}
          className="flex"
        >
          <input
            id="filter-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={dict.filters.searchPlaceholder}
            className="input"
          />
          <button type="submit" className="btn-dark btn-sm shrink-0 px-4" aria-label={dict.filters.search}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
          </button>
        </form>
      </div>

      {/* Categories */}
      {!lockedCategory ? (
        <div>
          <p className="label">{dict.filters.category}</p>
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() => push({ category: null })}
                className={cn(
                  'flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors',
                  !activeCategory
                    ? 'bg-forest-700 text-silver-50'
                    : 'text-gunmetal-700 dark:text-silver-300 hover:bg-silver-200',
                )}
              >
                {dict.filters.allCategories}
              </button>
            </li>
            {categories.map((category) => (
              <li key={category.slug}>
                <button
                  type="button"
                  onClick={() => push({ category: category.slug })}
                  className={cn(
                    'flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors',
                    activeCategory === category.slug
                      ? 'bg-forest-700 text-silver-50'
                      : 'text-gunmetal-700 dark:text-silver-300 hover:bg-silver-200',
                  )}
                >
                  <span>{category.name}</span>
                  {typeof category.count === 'number' ? (
                    <span
                      className={cn(
                        'text-[10px]',
                        activeCategory === category.slug ? 'text-silver-200' : 'text-silver-600 dark:text-silver-500',
                      )}
                    >
                      {category.count}
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Price */}
      <div>
        <p className="label">
          {dict.filters.price} ({priceRange.min} – {priceRange.max})
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            push({ min: minPrice || null, max: maxPrice || null });
          }}
          className="space-y-3"
        >
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder={String(priceRange.min)}
              aria-label={dict.filters.minPrice}
              className="input"
            />
            <span className="shrink-0 text-xs text-silver-600 dark:text-silver-500">{dict.filters.to}</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder={String(priceRange.max)}
              aria-label={dict.filters.maxPrice}
              className="input"
            />
          </div>
          <button type="submit" className="btn-outline btn-sm w-full">
            {dict.filters.applyPrice}
          </button>
        </form>
      </div>

      {/* Availability */}
      <div>
        <p className="label">{dict.filters.availability}</p>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-gunmetal-700 dark:text-silver-300">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => push({ stock: event.target.checked ? '1' : null })}
            className="checkbox"
          />
          {dict.filters.inStockOnly}
        </label>
      </div>

      {activeCount > 0 ? (
        <button
          type="button"
          onClick={() =>
            push({ category: null, min: null, max: null, q: null, stock: null, sort: null })
          }
          className="w-full border border-silver-400 dark:border-white/15 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gunmetal-600 dark:text-silver-400 transition-colors hover:border-red-600 hover:text-red-700"
        >
          {dict.filters.clearAll} ({activeCount})
        </button>
      ) : null}
    </div>
  );

  return (
    <>
      {/* Mobile toolbar */}
      <div className="mb-6 flex items-center gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpenMobile(true)}
          className="btn-outline btn-sm flex-1"
        >
          {dict.filters.title}
          {activeCount > 0 ? ` (${activeCount})` : ''}
        </button>
        <select
          value={activeSort}
          onChange={(event) => push({ sort: event.target.value })}
          aria-label={dict.filters.sortProducts}
          className="select flex-1 py-2 text-xs"
        >
          {sorts.map((sort) => (
            <option key={sort.value} value={sort.value}>
              {sort.label}
            </option>
          ))}
        </select>
      </div>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden w-64 shrink-0 lg:block',
          isPending && 'pointer-events-none opacity-60',
        )}
      >
        <div className="sticky top-32">
          <div className="mb-6 flex items-baseline justify-between border-b border-silver-300 dark:border-white/10 pb-3">
            <h2 className="font-display text-sm uppercase tracking-[0.18em]">{dict.filters.title}</h2>
            <span className="text-[11px] text-silver-700 dark:text-silver-500">{total} items</span>
          </div>
          {body}
          <div className="mt-8">
            <p className="label">{dict.filters.sortBy}</p>
            <select
              value={activeSort}
              onChange={(event) => push({ sort: event.target.value })}
              aria-label={dict.filters.sortProducts}
              className="select"
            >
              {sorts.map((sort) => (
                <option key={sort.value} value={sort.value}>
                  {sort.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {openMobile ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-gunmetal-950/70"
            onClick={() => setOpenMobile(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto bg-silver-50 p-5 dark:bg-gunmetal-900">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-lg uppercase tracking-wide">{dict.filters.title}</h2>
              <button
                type="button"
                onClick={() => setOpenMobile(false)}
                aria-label={dict.filters.closeFilters}
                className="flex h-9 w-9 items-center justify-center border border-silver-400 dark:border-white/15"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            {body}
            <button
              type="button"
              onClick={() => setOpenMobile(false)}
              className="btn-primary mt-8 w-full"
            >
              {dict.filters.showResults} ({total})
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
