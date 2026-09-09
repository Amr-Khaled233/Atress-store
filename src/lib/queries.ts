import { prisma, safeQuery } from './db';

export type ProductCard = {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  price: string;
  oldPrice: string | null;
  currency: string;
  images: string[];
  inStock: boolean;
  isNew: boolean;
  featured: boolean;
  views: number;
  category: { name: string; nameAr: string | null; slug: string } | null;
};

const cardSelect = {
  id: true,
  name: true,
  nameAr: true,
  slug: true,
  price: true,
  oldPrice: true,
  currency: true,
  images: true,
  inStock: true,
  isNew: true,
  featured: true,
  views: true,
  category: { select: { name: true, nameAr: true, slug: true } },
} as const;

type RawCard = {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  price: unknown;
  oldPrice: unknown;
  currency: string;
  images: string[];
  inStock: boolean;
  isNew: boolean;
  featured: boolean;
  views: number;
  category: { name: string; nameAr: string | null; slug: string } | null;
};

/** Prisma Decimal values are not serialisable across the RSC boundary. */
function toCard(row: RawCard): ProductCard {
  return {
    ...row,
    price: String(row.price ?? '0'),
    oldPrice: row.oldPrice == null ? null : String(row.oldPrice),
  };
}

export async function getFeaturedProducts(limit = 8) {
  const rows = await safeQuery(
    () =>
      prisma.product.findMany({
        where: { featured: true },
        select: cardSelect,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        take: limit,
      }),
    [],
  );
  return rows.map((row) => toCard(row as RawCard));
}

export async function getNewArrivals(limit = 8) {
  const rows = await safeQuery(
    () =>
      prisma.product.findMany({
        select: cardSelect,
        orderBy: [{ isNew: 'desc' }, { createdAt: 'desc' }],
        take: limit,
      }),
    [],
  );
  return rows.map((row) => toCard(row as RawCard));
}

export async function getFeaturedCategories(limit = 6) {
  return safeQuery(
    () =>
      prisma.category.findMany({
        where: { featured: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        take: limit,
        include: { _count: { select: { products: true } } },
      }),
    [],
  );
}

export async function getCategories() {
  return safeQuery(
    () =>
      prisma.category.findMany({
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        include: { _count: { select: { products: true } } },
      }),
    [],
  );
}

export async function getCategoryBySlug(slug: string) {
  return safeQuery(() => prisma.category.findUnique({ where: { slug } }), null);
}

export type ProductFilters = {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'popular';
  q?: string;
  inStockOnly?: boolean;
  page?: number;
  perPage?: number;
};

const ORDER_BY = {
  newest: [{ createdAt: 'desc' as const }],
  'price-asc': [{ price: 'asc' as const }],
  'price-desc': [{ price: 'desc' as const }],
  popular: [{ views: 'desc' as const }],
};

/** Filtered + paginated catalogue listing used by /products and /category/[slug]. */
export async function getProducts(filters: ProductFilters = {}) {
  const perPage = filters.perPage ?? 12;
  const page = Math.max(1, filters.page ?? 1);

  const where: Record<string, unknown> = {};
  if (filters.category) where.category = { slug: filters.category };
  if (filters.inStockOnly) where.inStock = true;
  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: 'insensitive' } },
      { nameAr: { contains: filters.q, mode: 'insensitive' } },
      { description: { contains: filters.q, mode: 'insensitive' } },
      { descriptionAr: { contains: filters.q, mode: 'insensitive' } },
    ];
  }
  if (filters.minPrice != null || filters.maxPrice != null) {
    where.price = {
      ...(filters.minPrice != null ? { gte: filters.minPrice } : {}),
      ...(filters.maxPrice != null ? { lte: filters.maxPrice } : {}),
    };
  }

  const result = await safeQuery(
    async () => {
      const [rows, total] = await Promise.all([
        prisma.product.findMany({
          where,
          select: cardSelect,
          orderBy: ORDER_BY[filters.sort ?? 'newest'],
          skip: (page - 1) * perPage,
          take: perPage,
        }),
        prisma.product.count({ where }),
      ]);
      return { rows, total };
    },
    { rows: [] as unknown[], total: 0 },
  );

  return {
    products: result.rows.map((row) => toCard(row as RawCard)),
    total: result.total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(result.total / perPage)),
  };
}

/** Price bounds across the catalogue — seeds the price filter inputs. */
export async function getPriceRange() {
  const result = await safeQuery(
    () => prisma.product.aggregate({ _min: { price: true }, _max: { price: true } }),
    null,
  );
  return {
    min: Math.floor(Number(result?._min.price ?? 0)),
    max: Math.ceil(Number(result?._max.price ?? 5000)) || 5000,
  };
}

export async function getProductBySlug(slug: string) {
  const product = await safeQuery(
    () =>
      prisma.product.findUnique({
        where: { slug },
        include: { category: { select: { id: true, name: true, nameAr: true, slug: true } } },
      }),
    null,
  );
  if (!product) return null;

  return {
    ...product,
    price: String(product.price),
    oldPrice: product.oldPrice == null ? null : String(product.oldPrice),
  };
}

export async function getRelatedProducts(categoryId: string, excludeId: string, limit = 4) {
  const rows = await safeQuery(
    () =>
      prisma.product.findMany({
        where: { categoryId, id: { not: excludeId } },
        select: cardSelect,
        orderBy: { views: 'desc' },
        take: limit,
      }),
    [],
  );
  return rows.map((row) => toCard(row as RawCard));
}

export async function getActiveBanners() {
  return safeQuery(
    () =>
      prisma.banner.findMany({
        where: { active: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
    [],
  );
}
