import type { Metadata } from 'next';
import { Suspense } from 'react';

import EmptyState from '@/components/EmptyState';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import ProductFilters from '@/components/ProductFilters';
import { parseFilters, type SearchParams } from '@/lib/filters';
import { localized, plural } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import { getCategories, getPriceRange, getProducts } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getI18n();
  return { title: dict.products.title, description: dict.products.description };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const filters = parseFilters(params);

  const [{ products, total, page, totalPages }, categories, priceRange, { dict, locale }] =
    await Promise.all([getProducts(filters), getCategories(), getPriceRange(), getI18n()]);

  const activeCategory = categories.find((category) => category.slug === filters.category);

  return (
    <>
      <PageHeader
        eyebrow={dict.products.eyebrow}
        title={
          activeCategory
            ? localized(activeCategory.name, activeCategory.nameAr, locale)
            : dict.products.title
        }
        description={
          localized(activeCategory?.description, activeCategory?.descriptionAr, locale) ||
          dict.products.description
        }
        breadcrumbs={[{ label: dict.breadcrumb.home, href: '/' }, { label: dict.products.title }]}
        meta={`${plural(total, dict.common.product, dict.common.products, locale)} ${dict.products.available}`}
      />

      <section className="container-page py-12">
        <div className="flex flex-col gap-10 lg:flex-row">
          <Suspense fallback={<div className="hidden w-64 shrink-0 lg:block" />}>
            <ProductFilters
              categories={categories.map((category) => ({
                name: localized(category.name, category.nameAr, locale),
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
                title={dict.products.noneTitle}
                description={dict.products.noneText}
                actionHref="/products"
                actionLabel={dict.products.reset}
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
