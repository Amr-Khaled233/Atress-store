import type { Metadata } from 'next';

import CategoryCard from '@/components/CategoryCard';
import EmptyState from '@/components/EmptyState';
import PageHeader from '@/components/PageHeader';
import { localized } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import { getCategories } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getI18n();
  return { title: dict.categories.title, description: dict.categories.description };
}

export default async function CategoriesPage() {
  const [categories, { dict, locale }] = await Promise.all([getCategories(), getI18n()]);

  return (
    <>
      <PageHeader
        eyebrow={dict.categories.eyebrow}
        title={dict.categories.title}
        description={dict.categories.description}
        breadcrumbs={[
          { label: dict.breadcrumb.home, href: '/' },
          { label: dict.breadcrumb.categories },
        ]}
      />

      <section className="container-page py-14">
        {categories.length === 0 ? (
          <EmptyState
            title={dict.categories.emptyTitle}
            description={dict.categories.emptyText}
            actionHref="/products"
            actionLabel={dict.categories.emptyAction}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <CategoryCard
                key={category.id}
                name={localized(category.name, category.nameAr, locale)}
                slug={category.slug}
                image={category.image}
                description={localized(category.description, category.descriptionAr, locale)}
                count={category._count.products}
                priority={index < 3}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
