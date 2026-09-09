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
import { getSettings } from '@/lib/settings';
import { formatPrice, productImage, whatsappLink } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Product not found' };

  const image = product.images[0];
  return {
    title: product.name,
    description:
      product.description?.slice(0, 160) ??
      `${product.name} — available now at ATREES. Ask about it on WhatsApp.`,
    openGraph: {
      title: product.name,
      description: product.description?.slice(0, 160) ?? undefined,
      images: image ? [{ url: image }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSettings()]);

  if (!product) notFound();

  const related = await getRelatedProducts(product.categoryId, product.id, 4);

  const price = Number(product.price);
  const oldPrice = product.oldPrice ? Number(product.oldPrice) : null;
  const discount = oldPrice && oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;

  const inquiry = [
    `Hello ${settings.storeName} 👋`,
    '',
    `I'm interested in this product:`,
    `• ${product.name}`,
    `• Price: ${formatPrice(product.price, product.currency)}`,
    product.category ? `• Category: ${product.category.name}` : null,
    '',
    'Could you tell me more about it?',
  ]
    .filter((line) => line !== null)
    .join('\n');

  return (
    <>
      <ViewTracker productId={product.id} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="border-b border-silver-300 bg-white">
        <ol className="container-page flex flex-wrap items-center gap-2 py-4 text-[10px] font-medium uppercase tracking-[0.16em] text-silver-700">
          <li>
            <Link href="/" className="transition-colors hover:text-forest-700">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/products" className="transition-colors hover:text-forest-700">
              Products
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
                  {product.category.name}
                </Link>
              </li>
            </>
          ) : null}
          <li aria-hidden="true">/</li>
          <li className="truncate text-gunmetal-900">{product.name}</li>
        </ol>
      </nav>

      <section className="container-page py-10 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ProductGallery images={product.images} name={product.name} />

          <div className="lg:pt-2">
            {product.category ? (
              <Link
                href={`/category/${product.category.slug}`}
                className="eyebrow transition-colors hover:text-forest-900"
              >
                {product.category.name}
              </Link>
            ) : null}

            <h1 className="mt-3 font-display text-3xl font-bold uppercase leading-tight tracking-tight text-gunmetal-900 sm:text-4xl">
              {product.name}
            </h1>
            {product.nameAr ? (
              <p className="mt-2 font-arabic text-lg text-gunmetal-600" dir="rtl">
                {product.nameAr}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="font-display text-3xl font-bold text-forest-700">
                {formatPrice(product.price, product.currency)}
              </span>
              {discount > 0 ? (
                <>
                  <span className="text-lg text-silver-600 line-through">
                    {formatPrice(product.oldPrice!, product.currency)}
                  </span>
                  <span className="badge bg-gold-500 text-gunmetal-900">Save {discount}%</span>
                </>
              ) : null}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.14em]">
              <span
                className={
                  product.inStock
                    ? 'badge bg-forest-50 text-forest-800 ring-1 ring-forest-200'
                    : 'badge bg-red-50 text-red-700 ring-1 ring-red-200'
                }
              >
                <span
                  className={`mr-2 inline-block h-1.5 w-1.5 rounded-full ${
                    product.inStock ? 'bg-forest-600' : 'bg-red-600'
                  }`}
                />
                {product.inStock ? 'In stock' : 'Currently unavailable'}
              </span>
              {product.isNew ? <span className="badge bg-gunmetal-900 text-silver-50">New in</span> : null}
              <span className="text-silver-600">{product.views} views</span>
            </div>

            {product.description ? (
              <div className="mt-8 border-t border-silver-300 pt-8">
                <h2 className="mb-3 text-sm tracking-[0.16em]">Description</h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-gunmetal-700">
                  {product.description}
                </p>
              </div>
            ) : null}

            {product.sizes.length > 0 ? (
              <div className="mt-8">
                <h2 className="mb-3 text-sm tracking-[0.16em]">Available sizes</h2>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <span
                      key={size}
                      className="min-w-12 border border-silver-400 bg-white px-3.5 py-2 text-center text-xs font-semibold uppercase tracking-wider text-gunmetal-800"
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {product.colors.length > 0 ? (
              <div className="mt-8">
                <h2 className="mb-3 text-sm tracking-[0.16em]">Available colours</h2>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <span
                      key={color}
                      className="border border-silver-400 bg-white px-3.5 py-2 text-xs font-medium capitalize text-gunmetal-800"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {/* WhatsApp enquiry */}
            <div className="mt-10 border border-silver-300 bg-white p-6 shadow-card">
              <p className="text-sm leading-relaxed text-gunmetal-700">
                Interested in this piece? Send us a message on WhatsApp — we will confirm your size,
                colour and delivery details right away.
              </p>
              <a
                href={whatsappLink(settings.whatsappNumber, inquiry)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp mt-5 w-full"
              >
                <WhatsappGlyph className="h-4 w-4" />
                Ask about this product
              </a>
              <p className="mt-3 text-center text-[10px] uppercase tracking-[0.16em] text-silver-600">
                No checkout · No account needed
              </p>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-silver-300 pt-8 text-xs">
              <div>
                <dt className="uppercase tracking-[0.14em] text-silver-600">Product code</dt>
                <dd className="mt-1 font-medium text-gunmetal-800">
                  {product.id.slice(-8).toUpperCase()}
                </dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.14em] text-silver-600">Collection</dt>
                <dd className="mt-1 font-medium text-gunmetal-800">
                  {product.category?.name ?? '—'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="border-t border-silver-300 bg-white">
        <div className="container-page py-16">
          <SectionHeading
            eyebrow="You may also like"
            title="More from this collection"
            href={product.category ? `/category/${product.category.slug}` : '/products'}
          />
          {related.length === 0 ? (
            <EmptyState
              title="Nothing else here yet"
              description="This is the only piece in this collection for now."
              actionHref="/products"
              actionLabel="Browse all products"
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
            name: product.name,
            description: product.description ?? undefined,
            image: product.images.length > 0 ? product.images : [productImage(product.images)],
            category: product.category?.name,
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
