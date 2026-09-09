import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import EmptyState from '@/components/EmptyState';
import { WhatsappGlyph } from '@/components/Header';
import ProductCard from '@/components/ProductCard';
import ProductGallery from '@/components/ProductGallery';
import SectionHeading from '@/components/SectionHeading';
import ViewTracker from '@/components/ViewTracker';
import { getProductBySlug, getRelatedProducts } from '@/lib/queries';
import { localized } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import { getSettings } from '@/lib/settings';
import { formatPrice, productImage, whatsappLink } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [product, { locale }] = await Promise.all([getProductBySlug(slug), getI18n()]);
  if (!product) return { title: 'Product not found' };

  const name = localized(product.name, product.nameAr, locale);
  const description = localized(product.description, product.descriptionAr, locale);
  const image = product.images[0];

  return {
    title: name,
    description: description.slice(0, 160) || `${name} · ATREES`,
    openGraph: {
      title: name,
      description: description.slice(0, 160) || undefined,
      images: image ? [{ url: image }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [product, settings, { dict, locale }] = await Promise.all([
    getProductBySlug(slug),
    getSettings(),
    getI18n(),
  ]);

  if (!product) notFound();

  const related = await getRelatedProducts(product.categoryId, product.id, 4);

  const productName = localized(product.name, product.nameAr, locale);
  const categoryName = product.category
    ? localized(product.category.name, product.category.nameAr, locale)
    : null;
  const productDescription = localized(product.description, product.descriptionAr, locale);

  const price = Number(product.price);
  const oldPrice = product.oldPrice ? Number(product.oldPrice) : null;
  const discount = oldPrice && oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;

  const inquiry = [
    `${dict.product.whatsappGreeting} ${settings.storeName} 👋`,
    '',
    dict.product.whatsappInterested,
    `• ${productName}`,
    `• ${dict.product.whatsappPrice}: ${formatPrice(product.price, product.currency)}`,
    categoryName ? `• ${dict.product.whatsappCategory}: ${categoryName}` : null,
    '',
    dict.product.whatsappTellMore,
  ]
    .filter((line) => line !== null)
    .join('\n');

  return (
    <>
      <ViewTracker productId={product.id} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="border-b border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900">
        <ol className="container-page flex flex-wrap items-center gap-2 py-4 text-[10px] font-medium uppercase tracking-[0.16em] text-silver-700 dark:text-silver-500">
          <li>
            <Link href="/" className="transition-colors hover:text-forest-700">
              {dict.breadcrumb.home}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/products" className="transition-colors hover:text-forest-700">
              {dict.breadcrumb.products}
            </Link>
          </li>
          {product.category ? (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/category/${product.category.slug}`}
                  className="transition-colors hover:text-forest-700"
                >
                  {categoryName}
                </Link>
              </li>
            </>
          ) : null}
          <li aria-hidden="true">/</li>
          <li className="truncate text-gunmetal-900 dark:text-silver-50">{productName}</li>
        </ol>
      </nav>

      <section className="container-page py-10 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ProductGallery images={product.images} name={productName} />

          <div className="lg:pt-2">
            {product.category ? (
              <Link
                href={`/category/${product.category.slug}`}
                className="eyebrow transition-colors hover:text-forest-900"
              >
                {categoryName}
              </Link>
            ) : null}

            <h1 className="mt-3 font-display text-3xl font-bold uppercase leading-tight tracking-tight text-gunmetal-900 dark:text-silver-50 sm:text-4xl">
              {productName}
            </h1>
            {locale === 'en' && product.nameAr ? (
              <p className="mt-2 font-arabic text-lg text-gunmetal-600 dark:text-silver-400" dir="rtl">
                {product.nameAr}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="font-display text-3xl font-bold text-forest-700 dark:text-forest-300">
                {formatPrice(product.price, product.currency)}
              </span>
              {discount > 0 ? (
                <>
                  <span className="text-lg text-silver-600 dark:text-silver-500 line-through">
                    {formatPrice(product.oldPrice!, product.currency)}
                  </span>
                  {/* Gold ground keeps dark text in both themes for contrast. */}
                  <span className="badge bg-gold-500 text-gunmetal-900">
                    {dict.common.save} {discount}%
                  </span>
                </>
              ) : null}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.14em]">
              <span
                className={
                  product.inStock
                    ? 'badge bg-forest-50 dark:bg-forest-900/40 text-forest-800 dark:text-forest-300 ring-1 ring-forest-200'
                    : 'badge bg-red-50 text-red-700 ring-1 ring-red-200'
                }
              >
                <span
                  className={`me-2 inline-block h-1.5 w-1.5 rounded-full ${
                    product.inStock ? 'bg-forest-600' : 'bg-red-600'
                  }`}
                />
                {product.inStock ? dict.product.inStock : dict.product.outOfStock}
              </span>
              {product.isNew ? <span className="badge bg-gunmetal-900 text-silver-50">{dict.product.newIn}</span> : null}
              <span className="text-silver-600 dark:text-silver-500">
                {product.views} {dict.common.views}
              </span>
            </div>

            {productDescription ? (
              <div className="mt-8 border-t border-silver-300 dark:border-white/10 pt-8">
                <h2 className="mb-3 text-sm tracking-[0.16em]">{dict.product.description}</h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-gunmetal-700 dark:text-silver-300">
                  {productDescription}
                </p>
              </div>
            ) : null}

            {product.sizes.length > 0 ? (
              <div className="mt-8">
                <h2 className="mb-3 text-sm tracking-[0.16em]">{dict.product.sizes}</h2>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <span
                      key={size}
                      className="min-w-12 border border-silver-400 dark:border-white/15 bg-white dark:bg-gunmetal-900 px-3.5 py-2 text-center text-xs font-semibold uppercase tracking-wider text-gunmetal-800 dark:text-silver-100"
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {product.colors.length > 0 ? (
              <div className="mt-8">
                <h2 className="mb-3 text-sm tracking-[0.16em]">{dict.product.colours}</h2>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <span
                      key={color}
                      className="border border-silver-400 dark:border-white/15 bg-white dark:bg-gunmetal-900 px-3.5 py-2 text-xs font-medium capitalize text-gunmetal-800 dark:text-silver-100"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {/* WhatsApp enquiry */}
            <div className="mt-10 border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-6 shadow-card">
              <p className="text-sm leading-relaxed text-gunmetal-700 dark:text-silver-300">
                {dict.product.enquiryText}
              </p>
              <a
                href={whatsappLink(settings.whatsappNumber, inquiry)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp mt-5 w-full"
              >
                <WhatsappGlyph className="h-4 w-4" />
                {dict.product.askAbout}
              </a>
              <p className="mt-3 text-center text-[10px] uppercase tracking-[0.16em] text-silver-600 dark:text-silver-500">
                {dict.product.noCheckout}
              </p>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-silver-300 dark:border-white/10 pt-8 text-xs">
              <div>
                <dt className="uppercase tracking-[0.14em] text-silver-600 dark:text-silver-500">
                  {dict.product.code}
                </dt>
                <dd className="mt-1 font-medium text-gunmetal-800 dark:text-silver-100">
                  {product.id.slice(-8).toUpperCase()}
                </dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.14em] text-silver-600 dark:text-silver-500">
                  {dict.product.collection}
                </dt>
                <dd className="mt-1 font-medium text-gunmetal-800 dark:text-silver-100">
                  {categoryName ?? '—'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="border-t border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900">
        <div className="container-page py-16">
          <SectionHeading
            eyebrow={dict.product.relatedEyebrow}
            title={dict.product.relatedTitle}
            href={product.category ? `/category/${product.category.slug}` : '/products'}
          />
          {related.length === 0 ? (
            <EmptyState
              title={dict.product.relatedEmptyTitle}
              description={dict.product.relatedEmptyText}
              actionHref="/products"
              actionLabel={dict.categories.emptyAction}
            />
          ) : (
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Structured data for search engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: productName,
            description: productDescription || undefined,
            image: product.images.length > 0 ? product.images : [productImage(product.images)],
            category: categoryName ?? undefined,
            brand: { '@type': 'Brand', name: settings.storeName },
            offers: {
              '@type': 'Offer',
              price,
              priceCurrency: product.currency,
              availability: product.inStock
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            },
          }),
        }}
      />
    </>
  );
}
