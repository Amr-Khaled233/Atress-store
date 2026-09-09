import Link from 'next/link';
import { notFound } from 'next/navigation';

import { deleteProductAction } from '@/app/admin/actions';
import DeleteButton from '@/components/admin/DeleteButton';
import ProductForm from '@/components/admin/ProductForm';
import { blobConfigured } from '@/lib/blob';
import { prisma, safeQuery } from '@/lib/db';
import { getI18n } from '@/lib/i18n/server';
import { getSettings } from '@/lib/settings';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [product, categories, settings] = await Promise.all([
    safeQuery(() => prisma.product.findUnique({ where: { id } }), null),
    safeQuery(
      () => prisma.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
      [],
    ),
    getSettings(),
  ]);

  const { dict } = await getI18n();
  const t = dict.admin.products;

  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/products"
            className="text-[11px] uppercase tracking-[0.14em] text-gunmetal-500 dark:text-silver-500 hover:text-forest-700"
          >
            ← {t.backToProducts}
          </Link>
          <h1 className="mt-3 font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
            {t.editTitle}
          </h1>
          <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
            {product.views} {dict.admin.common.views} · {t.added} {formatDate(product.createdAt)} ·{' '}
            <Link
              href={`/product/${product.slug}`}
              target="_blank"
              className="text-forest-700 dark:text-forest-300 underline hover:text-forest-900"
            >
              {t.viewOnStore}
            </Link>
          </p>
        </div>

        <DeleteButton
          action={deleteProductAction}
          id={product.id}
          label={dict.admin.common.delete}
          confirmMessage={`${product.name} — ${t.deleteConfirm}`}
        />
      </div>

      <ProductForm
        categories={categories}
        defaultCurrency={settings.currency}
        uploadsEnabled={blobConfigured}
        values={{
          id: product.id,
          name: product.name,
          nameAr: product.nameAr,
          description: product.description,
          descriptionAr: product.descriptionAr,
          price: String(product.price),
          oldPrice: product.oldPrice ? String(product.oldPrice) : null,
          currency: product.currency,
          images: product.images,
          sizes: product.sizes,
          colors: product.colors,
          inStock: product.inStock,
          featured: product.featured,
          isNew: product.isNew,
          sortOrder: product.sortOrder,
          categoryId: product.categoryId,
        }}
      />
    </div>
  );
}
