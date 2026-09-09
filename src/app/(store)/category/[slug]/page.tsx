import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import EmptyState from '@/components/EmptyState';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import ProductFilters from '@/components/ProductFilters';
import { parseFilters, type SearchParams } from '@/lib/filters';
import { localized, plural } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import { getCategories, getCategoryBySlug, getPriceRange, getProducts } from '@/lib/queries';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [category, { dict, locale }] = await Promise.all([getCategoryBySlug(slug), getI18n()]);
  if (!category) return { title: dict.categories.emptyTitle };

  const name = localized(category.name, category.nameAr, locale);
  return {
    title: name,
    description: localized(category.description, category.descriptionAr, locale) || name,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const filters = { ...parseFilters(query), category: slug };

  const [{ products, total, page, totalPages }, categories, priceRange, { dict, locale }] =
    await Promise.all([getProducts(filters), getCategories(), getPriceRange(), getI18n()]);

  return (
    <>
      <PageHeader
        eyebrow={dict.categories.collection}
        title={localized(category.name, category.nameAr, locale)}
        description={localized(category.description, category.descriptionAr, locale)}
        breadcrumbs={[
          { label: dict.breadcrumb.home, href: '/' },
          { label: dict.breadcrumb.categories, href: '/categories' },
          { label: localized(category.name, category.nameAr, locale) },
        ]}
        meta={`${plural(total, dict.common.product, dict.common.products, locale)} ${dict.categories.inCollection}`}
      />

      <section className="container-page py-12">
        <div className="flex flex-col gap-10 lg:flex-row">
          <Suspense fallback={<div className="hidden w-64 shrink-0 lg:block" />}>
            <ProductFilters
              categories={categories.map((item) => ({
                name: localized(item.name, item.nameAr, locale),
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
                title={dict.categories.nothingTitle}
                description={dict.categories.nothingText}
                actionHref="/products"
                actionLabel={dict.categories.emptyAction}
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
