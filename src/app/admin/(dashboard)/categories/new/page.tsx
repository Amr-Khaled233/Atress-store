import Link from 'next/link';

import CategoryForm from '@/components/admin/CategoryForm';
import { blobConfigured } from '@/lib/blob';

export const dynamic = 'force-dynamic';

export default function NewCategoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/categories"
          className="text-[11px] uppercase tracking-[0.14em] text-gunmetal-500 dark:text-silver-500 hover:text-forest-700"
        >
          ← Back to categories
        </Link>
        <h1 className="mt-3 font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
          Add category
        </h1>
        <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
          Categories group your products and drive the storefront navigation.
        </p>
      </div>

      <CategoryForm uploadsEnabled={blobConfigured} />
    </div>
  );
}
