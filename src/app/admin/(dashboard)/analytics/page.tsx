import Image from 'next/image';
import Link from 'next/link';

import { resetViewsAction } from '@/app/admin/actions';
import DeleteButton from '@/components/admin/DeleteButton';
import { prisma, safeQuery } from '@/lib/db';
import { formatPrice, productImage } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Row = {
  id: string;
  name: string;
  slug: string;
  views: number;
  images: string[];
  price: unknown;
  currency: string;
  inStock: boolean;
  category: { name: string } | null;
  _count: { viewLogs: number };
};

const RANGE_DAYS = 14;

export default async function AnalyticsPage() {
  const since = new Date();
  since.setDate(since.getDate() - (RANGE_DAYS - 1));
  since.setHours(0, 0, 0, 0);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - 6);
  startOfWeek.setHours(0, 0, 0, 0);

  const data = await safeQuery(
    async () => {
      const [rows, totals, todayCount, weekCount, recentLogs, uniqueVisitors] = await Promise.all([
        prisma.product.findMany({
          orderBy: [{ views: 'desc' }, { name: 'asc' }],
          select: {
            id: true,
            name: true,
            slug: true,
            views: true,
            images: true,
            price: true,
            currency: true,
            inStock: true,
            category: { select: { name: true } },
            _count: { select: { viewLogs: true } },
          },
        }),
        prisma.product.aggregate({ _sum: { views: true }, _count: true }),
        prisma.productView.count({ where: { createdAt: { gte: startOfToday } } }),
        prisma.productView.count({ where: { createdAt: { gte: startOfWeek } } }),
        prisma.productView.findMany({
          where: { createdAt: { gte: since } },
          select: { createdAt: true },
        }),
        prisma.productView.findMany({
          where: { createdAt: { gte: startOfWeek } },
          select: { ip: true },
          distinct: ['ip'],
        }),
      ]);

      return {
        rows: rows as Row[],
        totalViews: totals._sum.views ?? 0,
        productCount: totals._count,
        todayCount,
        weekCount,
        recentLogs,
        uniqueVisitors: uniqueVisitors.filter((entry) => entry.ip).length,
      };
    },
    {
      rows: [] as Row[],
      totalViews: 0,
      productCount: 0,
      todayCount: 0,
      weekCount: 0,
      recentLogs: [] as { createdAt: Date }[],
      uniqueVisitors: 0,
    },
  );

  // Build the daily buckets for the trend bars.
  const buckets = Array.from({ length: RANGE_DAYS }, (_, index) => {
    const day = new Date(since);
    day.setDate(since.getDate() + index);
    return { day, count: 0 };
  });

  for (const log of data.recentLogs) {
    const index = Math.floor(
      (new Date(log.createdAt).setHours(0, 0, 0, 0) - since.getTime()) / 86_400_000,
    );
    if (index >= 0 && index < buckets.length) buckets[index].count += 1;
  }

  const peak = Math.max(1, ...buckets.map((bucket) => bucket.count));
  const maxViews = data.rows[0]?.views ?? 0;
  const viewed = data.rows.filter((row) => row.views > 0);
  const average = viewed.length > 0 ? Math.round(data.totalViews / viewed.length) : 0;

  const stats = [
    { label: 'Total product views', value: data.totalViews },
    { label: 'Views today', value: data.todayCount },
    { label: 'Views last 7 days', value: data.weekCount },
    { label: 'Unique visitors (7d)', value: data.uniqueVisitors },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
            Every product page visit is counted individually and ranked below.
          </p>
        </div>

        {data.totalViews > 0 ? (
          <DeleteButton
            action={resetViewsAction}
            id=""
            label="Reset all counters"
            confirmMessage="Reset the view counter for every product? This clears the full view history and cannot be undone."
          />
        ) : null}
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-silver-700 dark:text-silver-500">
              {stat.label}
            </p>
            <p className="mt-3 font-display text-3xl font-bold text-gunmetal-900 dark:text-silver-50">
              {stat.value.toLocaleString('en-US')}
            </p>
          </div>
        ))}
      </div>

      {/* Trend */}
      <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="font-display text-sm uppercase tracking-[0.16em]">
            Views · last {RANGE_DAYS} days
          </h2>
          <p className="text-xs text-silver-700 dark:text-silver-500">
            Average {average} views per viewed product
          </p>
        </div>

        <div className="flex h-40 items-end gap-1.5">
          {buckets.map((bucket) => (
            <div key={bucket.day.toISOString()} className="group flex flex-1 flex-col items-center">
              <div className="relative flex w-full flex-1 items-end">
                <div
                  className="w-full bg-forest-600 transition-all group-hover:bg-forest-500"
                  style={{ height: `${(bucket.count / peak) * 100}%`, minHeight: bucket.count > 0 ? '3px' : '1px' }}
                  title={`${bucket.count} views`}
                />
                <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-gunmetal-900 px-1.5 py-0.5 text-[10px] text-silver-50 opacity-0 transition-opacity group-hover:opacity-100">
                  {bucket.count}
                </span>
              </div>
              <span className="mt-2 text-[9px] uppercase tracking-wide text-silver-600">
                {bucket.day.getDate()}
              </span>
            </div>
          ))}
        </div>
        {data.totalViews === 0 ? (
          <p className="mt-4 text-center text-xs text-silver-700 dark:text-silver-500">
            No views recorded yet — the chart fills in as visitors browse your products.
          </p>
        ) : null}
      </section>

      {/* Ranking table */}
      <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 shadow-card">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-silver-300 dark:border-white/10 px-5 py-4">
          <h2 className="font-display text-sm uppercase tracking-[0.16em]">
            Product views · most to least
          </h2>
          <p className="text-xs text-silver-700 dark:text-silver-500">
            {viewed.length} of {data.productCount} products viewed
          </p>
        </header>

        {data.rows.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm text-gunmetal-600 dark:text-silver-400">No products to report on yet.</p>
            <Link href="/admin/products/new" className="btn-primary btn-sm mt-5">
              Add a product
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-silver-300 dark:border-white/10 bg-silver-100 dark:bg-gunmetal-950">
                <tr className="text-left text-[10px] uppercase tracking-[0.14em] text-gunmetal-600 dark:text-silver-400">
                  <th className="px-4 py-3 font-semibold">#</th>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="hidden px-4 py-3 font-semibold sm:table-cell">Category</th>
                  <th className="hidden px-4 py-3 font-semibold md:table-cell">Price</th>
                  <th className="px-4 py-3 text-right font-semibold">Views</th>
                  <th className="hidden px-4 py-3 font-semibold lg:table-cell">Share</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-silver-200 dark:divide-white/10">
                {data.rows.map((row, index) => (
                  <tr key={row.id} className="transition-colors hover:bg-silver-50">
                    <td className="px-4 py-3">
                      <span
                        className={
                          index < 3
                            ? 'flex h-7 w-7 items-center justify-center bg-forest-700 font-display text-xs font-bold text-silver-50'
                            : 'flex h-7 w-7 items-center justify-center font-display text-xs font-bold text-silver-600 dark:text-silver-500'
                        }
                      >
                        {index + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden bg-silver-200 dark:bg-gunmetal-800">
                          <Image
                            src={productImage(row.images)}
                            alt=""
                            fill
                            sizes="60px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/product/${row.slug}`}
                            target="_blank"
                            className="block max-w-56 truncate font-medium text-gunmetal-900 dark:text-silver-50 hover:text-forest-700"
                          >
                            {row.name}
                          </Link>
                          {!row.inStock ? (
                            <span className="text-[10px] uppercase tracking-[0.12em] text-red-700">
                              Out of stock
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-gunmetal-700 dark:text-silver-300 sm:table-cell">
                      {row.category?.name ?? '—'}
                    </td>
                    <td className="hidden px-4 py-3 text-forest-700 dark:text-forest-300 md:table-cell">
                      {formatPrice(String(row.price), row.currency)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-display text-lg font-bold text-gunmetal-900 dark:text-silver-50">
                        {row.views}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-28 bg-silver-200 dark:bg-gunmetal-800">
                          <div
                            className="h-1.5 bg-forest-600"
                            style={{
                              width: `${maxViews > 0 ? (row.views / maxViews) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <span className="text-[11px] text-silver-700 dark:text-silver-500">
                          {data.totalViews > 0
                            ? `${Math.round((row.views / data.totalViews) * 100)}%`
                            : '0%'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/products/${row.id}/edit`}
                          className="text-[11px] uppercase tracking-[0.12em] text-forest-700 dark:text-forest-300 underline hover:text-forest-900"
                        >
                          Edit
                        </Link>
                        {row.views > 0 ? (
                          <DeleteButton
                            action={resetViewsAction}
                            id={row.id}
                            iconOnly
                            label="Reset counter"
                            confirmMessage={`Reset the view counter for "${row.name}"?`}
                          />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
