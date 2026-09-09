import Image from 'next/image';
import Link from 'next/link';

import { blobConfigured } from '@/lib/blob';
import { hasDatabase, prisma, safeQuery } from '@/lib/db';
import { getI18n } from '@/lib/i18n/server';
import { getSettings } from '@/lib/settings';
import { formatDate, formatPrice, productImage } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Summary = {
  products: number;
  categories: number;
  totalViews: number;
  outOfStock: number;
  featured: number;
  viewsToday: number;
  topProducts: {
    id: string;
    name: string;
    slug: string;
    views: number;
    images: string[];
    price: unknown;
    currency: string;
  }[];
  recentProducts: {
    id: string;
    name: string;
    slug: string;
    createdAt: Date;
    images: string[];
    price: unknown;
    currency: string;
    category: { name: string } | null;
  }[];
};

const EMPTY: Summary = {
  products: 0,
  categories: 0,
  totalViews: 0,
  outOfStock: 0,
  featured: 0,
  viewsToday: 0,
  topProducts: [],
  recentProducts: [],
};

export default async function AdminDashboardPage() {
  const [settings, { dict }] = await Promise.all([getSettings(), getI18n()]);
  const t = dict.admin.dashboard;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const summary = await safeQuery<Summary>(async () => {
    const [
      products,
      categories,
      viewsAggregate,
      outOfStock,
      featured,
      viewsToday,
      topProducts,
      recentProducts,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.product.aggregate({ _sum: { views: true } }),
      prisma.product.count({ where: { inStock: false } }),
      prisma.product.count({ where: { featured: true } }),
      prisma.productView.count({ where: { createdAt: { gte: startOfToday } } }),
      prisma.product.findMany({
        orderBy: { views: 'desc' },
        take: 5,
        select: { id: true, name: true, slug: true, views: true, images: true, price: true, currency: true },
      }),
      prisma.product.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          name: true,
          slug: true,
          createdAt: true,
          images: true,
          price: true,
          currency: true,
          category: { select: { name: true } },
        },
      }),
    ]);

    return {
      products,
      categories,
      totalViews: viewsAggregate._sum.views ?? 0,
      outOfStock,
      featured,
      viewsToday,
      topProducts,
      recentProducts,
    };
  }, EMPTY);

  const maxViews = summary.topProducts[0]?.views ?? 0;

  const stats = [
    {
      label: t.statProducts,
      value: summary.products,
      href: '/admin/products',
      icon: 'M4 7l8-4 8 4v10l-8 4-8-4V7Zm0 0l8 4 8-4M12 11v10',
    },
    {
      label: t.statCategories,
      value: summary.categories,
      href: '/admin/categories',
      icon: 'M4 5h7v7H4V5Zm9 0h7v7h-7V5ZM4 14h7v5H4v-5Zm9 0h7v5h-7v-5Z',
    },
    {
      label: t.statViews,
      value: summary.totalViews,
      href: '/admin/analytics',
      icon: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z',
    },
    {
      label: t.statViewsToday,
      value: summary.viewsToday,
      href: '/admin/analytics',
      icon: 'M4 20V10m5 10V4m5 16v-7m5 7V7',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
          {t.title}
        </h1>
        <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
          {t.subtitle}
        </p>
      </div>

      {/* Setup warnings */}
      {(!hasDatabase || !blobConfigured) && (
        <div className="border-l-2 border-gold-500 bg-gold-400/10 px-5 py-4 text-sm text-gunmetal-800 dark:text-silver-100">
          <p className="font-semibold uppercase tracking-[0.1em]">{t.setupTitle}</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-gunmetal-700 dark:text-silver-300">
            {!hasDatabase ? (
              <li>
                <code className="bg-silver-200 dark:bg-gunmetal-800 px-1">DATABASE_URL</code> is not set. Add your Vercel
                Postgres / Neon connection string, then run{' '}
                <code className="bg-silver-200 dark:bg-gunmetal-800 px-1">npm run db:push</code>.
              </li>
            ) : null}
            {!blobConfigured ? (
              <li>
                <code className="bg-silver-200 dark:bg-gunmetal-800 px-1">BLOB_READ_WRITE_TOKEN</code> is not set. Image
                uploads are disabled until you connect a Vercel Blob store.
              </li>
            ) : null}
          </ul>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card transition-all hover:border-forest-500 hover:shadow-lift"
          >
            <div className="flex items-start justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-silver-700 dark:text-silver-500">
                {stat.label}
              </p>
              <span className="flex h-9 w-9 items-center justify-center border border-forest-200 dark:border-forest-700 bg-forest-50 dark:bg-forest-900/40 text-forest-700 dark:text-forest-300 transition-colors group-hover:bg-forest-700 group-hover:text-silver-50">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d={stat.icon} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
            <p className="mt-4 font-display text-3xl font-bold text-gunmetal-900 dark:text-silver-50">
              {stat.value.toLocaleString('en-US')}
            </p>
          </Link>
        ))}
      </div>

      {/* Secondary stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-silver-700">
            {t.featured}
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-forest-700 dark:text-forest-300">{summary.featured}</p>
          <p className="mt-1 text-xs text-gunmetal-500 dark:text-silver-500">{t.featuredHint}</p>
        </div>
        <div className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-silver-700">
            {t.outOfStock}
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-red-700">{summary.outOfStock}</p>
          <p className="mt-1 text-xs text-gunmetal-500 dark:text-silver-500">{t.outOfStockHint}</p>
        </div>
        <div className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-silver-700 dark:text-silver-500">
            {t.whatsappNumber}
          </p>
          <p className="mt-2 font-display text-xl font-bold text-gunmetal-900 dark:text-silver-50">
            +{settings.whatsappNumber}
          </p>
          <Link
            href="/admin/settings"
            className="mt-1 inline-block text-xs text-forest-700 dark:text-forest-300 underline hover:text-forest-900"
          >
            {t.changeNumber}
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Most viewed */}
        <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 shadow-card">
          <header className="flex items-center justify-between border-b border-silver-300 dark:border-white/10 px-5 py-4">
            <h2 className="font-display text-sm uppercase tracking-[0.16em]">{t.mostViewed}</h2>
            <Link href="/admin/analytics" className="text-[11px] uppercase tracking-[0.12em] text-forest-700 dark:text-forest-300 underline">
              {t.fullReport}
            </Link>
          </header>

          {summary.topProducts.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-gunmetal-500 dark:text-silver-500">
              {t.noViews}
            </p>
          ) : (
            <ol className="divide-y divide-silver-200 dark:divide-white/10">
              {summary.topProducts.map((product, index) => (
                <li key={product.id} className="flex items-center gap-4 px-5 py-3.5">
                  <span className="w-5 shrink-0 font-display text-sm font-bold text-silver-600 dark:text-silver-500">
                    {index + 1}
                  </span>
                  <div className="relative h-12 w-10 shrink-0 overflow-hidden bg-silver-200 dark:bg-gunmetal-800">
                    <Image
                      src={productImage(product.images)}
                      alt=""
                      fill
                      sizes="60px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/product/${product.slug}`}
                      target="_blank"
                      className="block truncate text-sm font-medium text-gunmetal-900 dark:text-silver-50 hover:text-forest-700"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-silver-700 dark:text-silver-500">
                      {formatPrice(String(product.price), product.currency)}
                    </p>
                  </div>
                  <div className="w-24 shrink-0">
                    <p className="text-right font-display text-sm font-bold text-forest-700 dark:text-forest-300">
                      {product.views}
                    </p>
                    <div className="mt-1 h-1 w-full bg-silver-200 dark:bg-gunmetal-800">
                      <div
                        className="h-1 bg-forest-600"
                        style={{
                          width: `${maxViews > 0 ? Math.max(4, (product.views / maxViews) * 100) : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Recently added */}
        <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 shadow-card">
          <header className="flex items-center justify-between border-b border-silver-300 dark:border-white/10 px-5 py-4">
            <h2 className="font-display text-sm uppercase tracking-[0.16em]">{t.recentlyAdded}</h2>
            <Link href="/admin/products" className="text-[11px] uppercase tracking-[0.12em] text-forest-700 dark:text-forest-300 underline">
              {t.allProducts}
            </Link>
          </header>

          {summary.recentProducts.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm text-gunmetal-500 dark:text-silver-500">{t.noProducts}</p>
              <Link href="/admin/products/new" className="btn-primary btn-sm mt-4">
                {t.addFirst}
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-silver-200 dark:divide-white/10">
              {summary.recentProducts.map((product) => (
                <li key={product.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="relative h-12 w-10 shrink-0 overflow-hidden bg-silver-200 dark:bg-gunmetal-800">
                    <Image
                      src={productImage(product.images)}
                      alt=""
                      fill
                      sizes="60px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="block truncate text-sm font-medium text-gunmetal-900 dark:text-silver-50 hover:text-forest-700"
                    >
                      {product.name}
                    </Link>
                    <p className="truncate text-xs text-silver-700 dark:text-silver-500">
                      {product.category?.name ?? '—'} · {formatDate(product.createdAt)}
                    </p>
                  </div>
                  <p className="shrink-0 font-display text-sm font-bold text-forest-700 dark:text-forest-300">
                    {formatPrice(String(product.price), product.currency)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Quick actions */}
      <section>
        <h2 className="mb-4 font-display text-sm uppercase tracking-[0.16em]">{t.quickActions}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: '/admin/products/new', label: t.actionProduct },
            { href: '/admin/categories/new', label: t.actionCategory },
            { href: '/admin/homepage', label: t.actionHomepage },
            { href: '/admin/settings', label: t.actionSettings },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-gunmetal-700 dark:text-silver-300 shadow-card transition-all hover:border-forest-500 hover:text-forest-700"
            >
              {action.label} →
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
