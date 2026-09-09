import type { Metadata } from 'next';
import { Suspense } from 'react';

import EmptyState from '@/components/EmptyState';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import ProductFilters from '@/components/ProductFilters';
import { parseFilters, type SearchParams } from '@/lib/filters';
import { getCategories, getPriceRange, getProducts } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'All Products',
  description:
    'Browse the full ATREES catalogue — filter by category and price, then order on WhatsApp.',
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const filters = parseFilters(params);

  const [{ products, total, page, totalPages }, categories, priceRange] = await Promise.all([
    getProducts(filters),
    getCategories(),
    getPriceRange(),
  ]);

  const activeCategory = categories.find((category) => category.slug === filters.category);

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title={activeCategory ? activeCategory.name : 'All Products'}
        description={
          activeCategory?.description ??
          'Filter by collection, price and availability. Tap any piece for full details.'
        }
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'All Products' }]}
        meta={`${total} ${total === 1 ? 'product' : 'products'} available`}
      />

      <section className="container-page py-12">
        <div className="flex flex-col gap-10 lg:flex-row">
          <Suspense fallback={<div className="hidden w-64 shrink-0 lg:block" />}>
            <ProductFilters
              categories={categories.map((category) => ({
                name: category.name,
                slug: category.slug,
                count: category._count.products,
              }))}
              priceRange={priceRange}
              total={total}
            />
          </Suspense>

          <div className="min-w-0 flex-1">
            {products.length === 0 ? (
              <EmptyState
                title="No products match these filters"
                description="Try widening your price range, clearing the search term, or picking another category."
                actionHref="/products"
                actionLabel="Reset filters"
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
                  searchParams={params}
                  basePath="/products"
                />
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
