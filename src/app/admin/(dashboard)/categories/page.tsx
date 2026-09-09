import Image from 'next/image';
import Link from 'next/link';

import { deleteCategoryAction } from '@/app/admin/actions';
import DeleteButton from '@/components/admin/DeleteButton';
import { prisma, safeQuery } from '@/lib/db';
import { PLACEHOLDER_IMAGE } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const categories = await safeQuery(
    () =>
      prisma.category.findMany({
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        include: { _count: { select: { products: true } } },
      }),
    [],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
            Categories
          </h1>
          <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
            {categories.length} {categories.length === 1 ? 'category' : 'categories'}. Deleting a
            category also deletes its products.
          </p>
        </div>
        <Link href="/admin/categories/new" className="btn-primary">
          + Add category
        </Link>
      </div>

      {categories.length === 0 ? (
        <div className="border border-dashed border-silver-400 dark:border-white/15 bg-white dark:bg-gunmetal-900 px-6 py-16 text-center">
          <p className="font-display text-lg uppercase tracking-wide text-gunmetal-800 dark:text-silver-100">
            No categories yet
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gunmetal-600 dark:text-silver-400">
            Categories organise your catalogue — create one before adding products.
          </p>
          <Link href="/admin/categories/new" className="btn-primary mt-6">
            Create the first category
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <div key={category.id} className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 shadow-card">
              <div className="relative aspect-[16/9] bg-silver-200 dark:bg-gunmetal-800">
                <Image
                  src={category.image || PLACEHOLDER_IMAGE}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 380px"
                  className="object-cover"
                />
                {category.featured ? (
                  <span className="absolute left-0 top-3 badge bg-forest-700 text-silver-50">
                    On homepage
                  </span>
                ) : null}
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base uppercase tracking-wide text-gunmetal-900 dark:text-silver-50">
                      {category.name}
                    </h2>
                    {category.nameAr ? (
                      <p className="truncate font-arabic text-sm text-gunmetal-500 dark:text-silver-500" dir="rtl">
                        {category.nameAr}
                      </p>
                    ) : null}
                  </div>
                  <span className="shrink-0 border border-silver-400 dark:border-white/15 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-gunmetal-600 dark:text-silver-400">
                    {category._count.products} {category._count.products === 1 ? 'item' : 'items'}
                  </span>
                </div>

                {category.description ? (
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-gunmetal-600 dark:text-silver-400">
                    {category.description}
                  </p>
                ) : null}

                <p className="mt-3 truncate text-[11px] text-silver-700 dark:text-silver-500">/category/{category.slug}</p>

                <div className="mt-4 flex items-center gap-2">
                  <Link
                    href={`/admin/categories/${category.id}/edit`}
                    className="btn-outline btn-sm flex-1"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/category/${category.slug}`}
                    target="_blank"
                    title="View on store"
                    className="flex h-9 w-9 items-center justify-center border border-silver-400 dark:border-white/15 text-gunmetal-600 dark:text-silver-400 transition-colors hover:border-forest-600 hover:text-forest-700"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
                      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
                      <circle cx="12" cy="12" r="2.5" />
                    </svg>
                  </Link>
                  <DeleteButton
                    action={deleteCategoryAction}
                    id={category.id}
                    iconOnly
                    label="Delete category"
                    confirmMessage={
                      category._count.products > 0
                        ? `Delete "${category.name}"? Its ${category._count.products} product(s) and their images will be deleted too.`
                        : `Delete "${category.name}"?`
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
