import type { ProductFilters } from './queries';

export type SearchParams = Record<string, string | string[] | undefined>;

export function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function toNumber(value: string | string[] | undefined) {
  const raw = single(value);
  if (!raw) return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

const SORTS: NonNullable<ProductFilters['sort']>[] = [
  'newest',
  'price-asc',
  'price-desc',
  'popular',
];

/** Reads the catalogue filter state out of the URL search params. */
export function parseFilters(searchParams: SearchParams, perPage = 12): ProductFilters {
  const sort = single(searchParams.sort) as NonNullable<ProductFilters['sort']>;
  return {
    category: single(searchParams.category) || undefined,
    minPrice: toNumber(searchParams.min),
    maxPrice: toNumber(searchParams.max),
    q: single(searchParams.q)?.trim() || undefined,
    inStockOnly: single(searchParams.stock) === '1',
    sort: sort && SORTS.includes(sort) ? sort : 'newest',
    page: toNumber(searchParams.page) || 1,
    perPage,
  };
}
