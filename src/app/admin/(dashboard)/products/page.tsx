import Image from 'next/image';
import Link from 'next/link';

import { deleteProductAction } from '@/app/admin/actions';
import DeleteButton from '@/components/admin/DeleteButton';
import FlagToggle from '@/components/admin/FlagToggle';
import { prisma, safeQuery } from '@/lib/db';
import { getI18n } from '@/lib/i18n/server';
import { formatPrice, productImage } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<{ q?: string; category?: string; stock?: string }>;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { q, category, stock } = await searchParams;

  const where: Record<string, unknown> = {};
  if (q) where.name = { contains: q, mode: 'insensitive' };
  if (category) where.categoryId = category;
  if (stock === 'out') where.inStock = false;
  if (stock === 'in') where.inStock = true;

  const [products, categories, { dict }] = await Promise.all([
    safeQuery(
      () =>
        prisma.product.findMany({
          where,
          orderBy: [{ createdAt: 'desc' }],
          include: { category: { select: { name: true } } },
        }),
      [],
    ),
    safeQuery(() => prisma.category.findMany({ orderBy: { name: 'asc' } }), []),
    getI18n(),
  ]);

  const t = dict.admin.products;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
            {t.title}
          </h1>
          <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
            {products.length} {dict.admin.common.products}{' '}
            {category || q || stock ? t.countFiltered : t.countSuffix}
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          {t.add}
        </Link>
      </div>

      {/* Filters */}
      <form className="flex flex-wrap items-end gap-3 border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-4 shadow-card">
        <div className="min-w-48 flex-1">
          <label htmlFor="q" className="label">
            {t.search}
          </label>
          <input id="q" name="q" defaultValue={q ?? ''} placeholder={t.searchPlaceholder} className="input" />
        </div>
        <div className="min-w-40">
          <label htmlFor="category" className="label">
            {t.category}
          </label>
          <select id="category" name="category" defaultValue={category ?? ''} className="select">
            <option value="">{t.allCategories}</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-36">
          <label htmlFor="stock" className="label">
            {t.stock}
          </label>
          <select id="stock" name="stock" defaultValue={stock ?? ''} className="select">
            <option value="">{t.anyStock}</option>
            <option value="in">{t.inStock}</option>
            <option value="out">{t.outOfStock}</option>
          </select>
        </div>
        <button type="submit" className="btn-dark btn-sm h-[42px]">
          {t.filter}
        </button>
        {q || category || stock ? (
          <Link href="/admin/products" className="btn-outline btn-sm h-[42px]">
            {t.reset}
          </Link>
        ) : null}
      </form>

      {products.length === 0 ? (
        <div className="border border-dashed border-silver-400 dark:border-white/15 bg-white dark:bg-gunmetal-900 px-6 py-16 text-center">
          <p className="font-display text-lg uppercase tracking-wide text-gunmetal-800 dark:text-silver-100">
            {t.noneTitle}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gunmetal-600 dark:text-silver-400">
            {categories.length === 0
              ? t.noneCategoryFirst
              : t.noneHint}
          </p>
          <Link
            href={categories.length === 0 ? '/admin/categories/new' : '/admin/products/new'}
            className="btn-primary mt-6"
          >
            {categories.length === 0 ? t.createCategory : dict.admin.dashboard.actionProduct}
          </Link>
        </div>
      ) : (
        <div className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 shadow-card">
          {/* Desktop table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-sm">
              <thead className="border-b border-silver-300 dark:border-white/10 bg-silver-100 dark:bg-gunmetal-950">
                <tr className="text-left text-[10px] uppercase tracking-[0.14em] text-gunmetal-600 dark:text-silver-400">
                  <th className="px-4 py-3 font-semibold">{t.colProduct}</th>
                  <th className="px-4 py-3 font-semibold">{t.colCategory}</th>
                  <th className="px-4 py-3 font-semibold">{t.colPrice}</th>
                  <th className="px-4 py-3 text-center font-semibold">{t.colViews}</th>
                  <th className="px-4 py-3 text-center font-semibold">{t.colInStock}</th>
                  <th className="px-4 py-3 text-center font-semibold">{t.colFeatured}</th>
                  <th className="px-4 py-3 text-end font-semibold">{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-silver-200 dark:divide-white/10">
                {products.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-silver-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-14 w-11 shrink-0 overflow-hidden bg-silver-200 dark:bg-gunmetal-800">
                          <Image
                            src={productImage(product.images)}
                            alt=""
                            fill
                            sizes="60px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-gunmetal-900 dark:text-silver-50">{product.name}</p>
                          <p className="truncate text-xs text-silver-700 dark:text-silver-500">
                            {product.images.length}{' '}
                            {product.images.length === 1 ? t.image : t.images}
                            {product.isNew ? ` · ${t.newBadge}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gunmetal-700 dark:text-silver-300">{product.category?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-forest-700 dark:text-forest-300">
                        {formatPrice(String(product.price), product.currency)}
                      </p>
                      {product.oldPrice ? (
                        <p className="text-xs text-silver-600 dark:text-silver-500 line-through">
                          {formatPrice(String(product.oldPrice), product.currency)}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-center font-display font-bold text-gunmetal-800 dark:text-silver-100">
                      {product.views}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <FlagToggle id={product.id} field="inStock" value={product.inStock} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <FlagToggle id={product.id} field="featured" value={product.featured} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          title={t.viewOnStore}
                          className="flex h-9 w-9 items-center justify-center border border-silver-400 dark:border-white/15 text-gunmetal-600 dark:text-silver-400 transition-colors hover:border-forest-600 hover:text-forest-700"
                        >
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
                            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
                            <circle cx="12" cy="12" r="2.5" />
                          </svg>
                        </Link>
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          title={dict.admin.common.edit}
                          className="flex h-9 w-9 items-center justify-center border border-silver-400 dark:border-white/15 text-gunmetal-600 dark:text-silver-400 transition-colors hover:border-forest-600 hover:text-forest-700"
                        >
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
                            <path d="M4 20h4l10-10-4-4L4 16v4Z" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </Link>
                        <DeleteButton
                          action={deleteProductAction}
                          id={product.id}
                          iconOnly
                          label={dict.admin.common.delete}
                          confirmMessage={`${product.name} — ${t.deleteConfirm}`}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="divide-y divide-silver-200 dark:divide-white/10 lg:hidden">
            {products.map((product) => (
              <li key={product.id} className="p-4">
                <div className="flex gap-4">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-silver-200 dark:bg-gunmetal-800">
                    <Image
                      src={productImage(product.images)}
                      alt=""
                      fill
                      sizes="100px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-gunmetal-900 dark:text-silver-50">{product.name}</p>
                    <p className="mt-0.5 text-xs text-silver-700 dark:text-silver-500">{product.category?.name ?? '—'}</p>
                    <p className="mt-1.5 font-display font-bold text-forest-700 dark:text-forest-300">
                      {formatPrice(String(product.price), product.currency)}
                    </p>
                    <p className="mt-1 text-xs text-gunmetal-500 dark:text-silver-500">{product.views} views</p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <FlagToggle id={product.id} field="inStock" value={product.inStock} withLabel />
                      <FlagToggle id={product.id} field="featured" value={product.featured} withLabel />
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <Link href={`/admin/products/${product.id}/edit`} className="btn-outline btn-sm">
                        {dict.admin.common.edit}
                      </Link>
                      <DeleteButton
                        action={deleteProductAction}
                        id={product.id}
                        label={dict.admin.common.delete}
                        confirmMessage={`${product.name} — ${t.deleteConfirm}`}
                      />
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
