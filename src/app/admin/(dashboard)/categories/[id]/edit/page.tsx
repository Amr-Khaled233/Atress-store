import Link from 'next/link';
import { notFound } from 'next/navigation';

import { deleteCategoryAction } from '@/app/admin/actions';
import CategoryForm from '@/components/admin/CategoryForm';
import DeleteButton from '@/components/admin/DeleteButton';
import { blobConfigured } from '@/lib/blob';
import { prisma, safeQuery } from '@/lib/db';
import { getI18n } from '@/lib/i18n/server';

export const dynamic = 'force-dynamic';

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const category = await safeQuery(
    () =>
      prisma.category.findUnique({
        where: { id },
        include: { _count: { select: { products: true } } },
      }),
    null,
  );

  if (!category) notFound();

  const { dict } = await getI18n();
  const t = dict.admin.categories;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/categories"
            className="text-[11px] uppercase tracking-[0.14em] text-gunmetal-500 dark:text-silver-500 hover:text-forest-700"
          >
            ← {t.backToCategories}
          </Link>
          <h1 className="mt-3 font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
            {t.editTitle}
          </h1>
          <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
            {category._count.products} {dict.admin.common.products} ·{' '}
            <Link
              href={`/category/${category.slug}`}
              target="_blank"
              className="text-forest-700 dark:text-forest-300 underline hover:text-forest-900"
            >
              {dict.admin.products.viewOnStore}
            </Link>
          </p>
        </div>

        <DeleteButton
          action={deleteCategoryAction}
          id={category.id}
          label={dict.admin.common.delete}
          confirmMessage={
            category._count.products > 0
              ? `${category.name} — ${t.deleteConfirm} ${t.deleteWithProducts}`
              : `${category.name} — ${t.deleteConfirm}`
          }
        />
      </div>

      <CategoryForm
        uploadsEnabled={blobConfigured}
        values={{
          id: category.id,
          name: category.name,
          nameAr: category.nameAr,
          description: category.description,
          descriptionAr: category.descriptionAr,
          image: category.image,
          featured: category.featured,
          sortOrder: category.sortOrder,
        }}
      />
    </div>
  );
}
