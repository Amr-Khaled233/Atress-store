import Link from 'next/link';

import CategoryForm from '@/components/admin/CategoryForm';
import { blobConfigured } from '@/lib/blob';
import { getI18n } from '@/lib/i18n/server';

export const dynamic = 'force-dynamic';

export default async function NewCategoryPage() {
  const { dict } = await getI18n();
  const t = dict.admin.categories;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/categories"
          className="text-[11px] uppercase tracking-[0.14em] text-gunmetal-500 dark:text-silver-500 hover:text-forest-700"
        >
          ← {t.backToCategories}
        </Link>
        <h1 className="mt-3 font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
          {t.addTitle}
        </h1>
        <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
          {t.addSubtitle}
        </p>
      </div>

      <CategoryForm uploadsEnabled={blobConfigured} />
    </div>
  );
}
