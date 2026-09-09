import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import EmptyState from '@/components/EmptyState';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import ProductFilters from '@/components/ProductFilters';
import { parseFilters, type SearchParams } from '@/lib/filters';
import { getCategories, getCategoryBySlug, getPriceRange, getProducts } from '@/lib/queries';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: 'Category not found' };

  return {
    title: category.name,
    description:
      category.description ?? `Browse the ${category.name} collection at ATREES — Men's Fashion & More.`,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const filters = { ...parseFilters(query), category: slug };

  const [{ products, total, page, totalPages }, categories, priceRange] = await Promise.all([
    getProducts(filters),
    getCategories(),
    getPriceRange(),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Collection"
        title={category.name}
        description={category.description}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Categories', href: '/categories' },
          { label: category.name },
        ]}
        meta={`${total} ${total === 1 ? 'product' : 'products'} in this collection`}
      />

      <section className="container-page py-12">
        <div className="flex flex-col gap-10 lg:flex-row">
          <Suspense fallback={<div className="hidden w-64 shrink-0 lg:block" />}>
            <ProductFilters
              categories={categories.map((item) => ({
                name: item.name,
                slug: item.slug,
                count: item._count.products,
              }))}
              priceRange={priceRange}
              lockedCategory={slug}
              total={total}
            />
          </Suspense>

          <div className="min-w-0 flex-1">
            {products.length === 0 ? (
              <EmptyState
                title="Nothing here yet"
                description="This collection has no products matching your filters. Try clearing them or explore the full catalogue."
                actionHref="/products"
                actionLabel="Browse all products"
              />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-3">
                  {products.map((product, index) => (
                    <ProductCard key={product.id} product={product} priority={index < 3} />
                  ))}
                </div>

                <Pagination
                  page={page}
                  totalPages={totalPages}
                  searchParams={query}
                  basePath={`/category/${slug}`}
                />
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
