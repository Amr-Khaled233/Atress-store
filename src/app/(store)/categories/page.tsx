import type { Metadata } from 'next';

import CategoryCard from '@/components/CategoryCard';
import EmptyState from '@/components/EmptyState';
import PageHeader from '@/components/PageHeader';
import { getCategories } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Categories',
  description: 'Browse every ATREES collection — shirts, trousers, jackets, shoes and more.',
};

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <>
      <PageHeader
        eyebrow="Collections"
        title="Shop by Category"
        description="Pick a collection to see everything inside it."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Categories' }]}
      />

      <section className="container-page py-14">
        {categories.length === 0 ? (
          <EmptyState
            title="No categories yet"
            description="Categories added from the admin dashboard will show up here."
            actionHref="/products"
            actionLabel="Browse all products"
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <CategoryCard
                key={category.id}
                name={category.name}
                slug={category.slug}
                image={category.image}
                description={category.description}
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
