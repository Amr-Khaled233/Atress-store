import Link from 'next/link';

import ProductForm from '@/components/admin/ProductForm';
import { blobConfigured } from '@/lib/blob';
import { prisma, safeQuery } from '@/lib/db';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function NewProductPage() {
  const [categories, settings] = await Promise.all([
    safeQuery(
      () => prisma.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
      [],
    ),
    getSettings(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-[11px] uppercase tracking-[0.14em] text-gunmetal-500 dark:text-silver-500 hover:text-forest-700"
        >
          ← Back to products
        </Link>
        <h1 className="mt-3 font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
          Add product
        </h1>
        <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
          Fill in the details — the product goes live on the storefront as soon as you save.
        </p>
      </div>

      <ProductForm
        categories={categories}
        defaultCurrency={settings.currency}
        uploadsEnabled={blobConfigured}
      />
    </div>
  );
}
