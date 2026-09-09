import Image from 'next/image';
import Link from 'next/link';

import { deleteProductAction } from '@/app/admin/actions';
import DeleteButton from '@/components/admin/DeleteButton';
import FlagToggle from '@/components/admin/FlagToggle';
import { prisma, safeQuery } from '@/lib/db';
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

  const [products, categories] = await Promise.all([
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
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
            Products
          </h1>
          <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
            {products.length} {products.length === 1 ? 'product' : 'products'}
            {category || q || stock ? ' matching your filters' : ' in the catalogue'}.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          + Add product
        </Link>
      </div>

      {/* Filters */}
      <form className="flex flex-wrap items-end gap-3 border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-4 shadow-card">
        <div className="min-w-48 flex-1">
          <label htmlFor="q" className="label">
            Search
          </label>
          <input id="q" name="q" defaultValue={q ?? ''} placeholder="Product name…" className="input" />
        </div>
        <div className="min-w-40">
          <label htmlFor="category" className="label">
            Category
          </label>
          <select id="category" name="category" defaultValue={category ?? ''} className="select">
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-36">
          <label htmlFor="stock" className="label">
            Stock
          </label>
          <select id="stock" name="stock" defaultValue={stock ?? ''} className="select">
            <option value="">Any</option>
            <option value="in">In stock</option>
            <option value="out">Out of stock</option>
          </select>
        </div>
        <button type="submit" className="btn-dark btn-sm h-[42px]">
          Filter
        </button>
        {q || category || stock ? (
          <Link href="/admin/products" className="btn-outline btn-sm h-[42px]">
            Reset
          </Link>
        ) : null}
      </form>

      {products.length === 0 ? (
        <div className="border border-dashed border-silver-400 dark:border-white/15 bg-white dark:bg-gunmetal-900 px-6 py-16 text-center">
          <p className="font-display text-lg uppercase tracking-wide text-gunmetal-800 dark:text-silver-100">
            No products found
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gunmetal-600 dark:text-silver-400">
            {categories.length === 0
              ? 'Create a category first, then add products to it.'
              : 'Add your first product — it appears on the storefront immediately.'}
          </p>
          <Link
            href={categories.length === 0 ? '/admin/categories/new' : '/admin/products/new'}
            className="btn-primary mt-6"
          >
            {categories.length === 0 ? 'Create a category' : 'Add product'}
          </Link>
        </div>
      ) : (
        <div className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 shadow-card">
          {/* Desktop table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-sm">
              <thead className="border-b border-silver-300 dark:border-white/10 bg-silver-100 dark:bg-gunmetal-950">
                <tr className="text-left text-[10px] uppercase tracking-[0.14em] text-gunmetal-600 dark:text-silver-400">
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 text-center font-semibold">Views</th>
                  <th className="px-4 py-3 text-center font-semibold">In stock</th>
                  <th className="px-4 py-3 text-center font-semibold">Featured</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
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
                            {product.images.length} {product.images.length === 1 ? 'image' : 'images'}
                            {product.isNew ? ' · New' : ''}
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
                          title="View on store"
                          className="flex h-9 w-9 items-center justify-center border border-silver-400 dark:border-white/15 text-gunmetal-600 dark:text-silver-400 transition-colors hover:border-forest-600 hover:text-forest-700"
                        >
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
                            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
                            <circle cx="12" cy="12" r="2.5" />
                          </svg>
                        </Link>
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          title="Edit"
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
                          label="Delete product"
                          confirmMessage={`Delete "${product.name}"? This also removes its images and view history.`}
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
                        Edit
                      </Link>
                      <DeleteButton
                        action={deleteProductAction}
                        id={product.id}
                        label="Delete"
                        confirmMessage={`Delete "${product.name}"? This also removes its images and view history.`}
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
