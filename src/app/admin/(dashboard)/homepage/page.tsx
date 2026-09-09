import Image from 'next/image';
import Link from 'next/link';

import { deleteBannerAction } from '@/app/admin/actions';
import BannerForm from '@/components/admin/BannerForm';
import DeleteButton from '@/components/admin/DeleteButton';
import FlagToggle from '@/components/admin/FlagToggle';
import HomepageForm from '@/components/admin/HomepageForm';
import { blobConfigured } from '@/lib/blob';
import { prisma, safeQuery } from '@/lib/db';
import { getSettings } from '@/lib/settings';
import { productImage } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminHomepagePage() {
  const [settings, banners, featured, featuredCategories] = await Promise.all([
    getSettings(),
    safeQuery(
      () => prisma.banner.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }),
      [],
    ),
    safeQuery(
      () =>
        prisma.product.findMany({
          where: { featured: true },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
          select: {
            id: true,
            name: true,
            images: true,
            featured: true,
            category: { select: { name: true } },
          },
        }),
      [],
    ),
    safeQuery(
      () =>
        prisma.category.findMany({
          where: { featured: true },
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
          select: { id: true, name: true, image: true, _count: { select: { products: true } } },
        }),
      [],
    ),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
          Homepage content
        </h1>
        <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
          Hero section, promo banners, and what gets featured on the storefront home.
        </p>
      </div>

      <HomepageForm settings={settings} uploadsEnabled={blobConfigured} />

      {/* Banners */}
      <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
        <h2 className="mb-1 font-display text-sm uppercase tracking-[0.16em]">Promo banners</h2>
        <p className="mb-6 text-xs text-gunmetal-600 dark:text-silver-400">
          The first two active banners are shown side by side on the homepage.
        </p>

        {banners.length > 0 ? (
          <ul className="mb-8 grid gap-4 sm:grid-cols-2">
            {banners.map((banner) => (
              <li key={banner.id} className="border border-silver-300 dark:border-white/10">
                <div className="relative aspect-[16/9] bg-silver-200 dark:bg-gunmetal-800">
                  <Image
                    src={banner.image}
                    alt={banner.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 420px"
                    className="object-cover"
                  />
                  {!banner.active ? (
                    <span className="absolute left-0 top-3 badge bg-gunmetal-900 text-silver-50">
                      Hidden
                    </span>
                  ) : null}
                </div>
                <div className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gunmetal-900 dark:text-silver-50">{banner.title}</p>
                    {banner.subtitle ? (
                      <p className="truncate text-xs text-gunmetal-600 dark:text-silver-400">{banner.subtitle}</p>
                    ) : null}
                    {banner.link ? (
                      <p className="mt-1 truncate text-[11px] text-silver-700 dark:text-silver-500">→ {banner.link}</p>
                    ) : null}
                  </div>
                  <DeleteButton
                    action={deleteBannerAction}
                    id={banner.id}
                    iconOnly
                    label="Delete banner"
                    confirmMessage={`Delete the banner "${banner.title}"?`}
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="border-t border-silver-300 dark:border-white/10 pt-6">
          <h3 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gunmetal-600 dark:text-silver-400">
            Add a banner
          </h3>
          <BannerForm uploadsEnabled={blobConfigured} />
        </div>
      </section>

      {/* Featured products */}
      <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm uppercase tracking-[0.16em]">Featured products</h2>
            <p className="mt-1 text-xs text-gunmetal-600 dark:text-silver-400">
              {featured.length === 0
                ? 'Nothing featured, so the homepage falls back to your newest arrivals.'
                : `${featured.length} product${featured.length === 1 ? '' : 's'} in the homepage showcase.`}
            </p>
          </div>
          <Link href="/admin/products" className="btn-outline btn-sm">
            Manage products
          </Link>
        </div>

        {featured.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <li key={product.id} className="border border-silver-300 dark:border-white/10">
                <div className="relative aspect-portrait bg-silver-200 dark:bg-gunmetal-800">
                  <Image
                    src={productImage(product.images)}
                    alt=""
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                </div>
                <div className="p-3">
                  <p className="truncate text-sm font-medium text-gunmetal-900 dark:text-silver-50">{product.name}</p>
                  <p className="truncate text-[11px] text-silver-700 dark:text-silver-500">
                    {product.category?.name ?? '—'}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <FlagToggle id={product.id} field="featured" value={product.featured} withLabel />
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="text-[11px] uppercase tracking-[0.12em] text-forest-700 dark:text-forest-300 underline"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border border-dashed border-silver-400 dark:border-white/15 px-4 py-8 text-center text-sm text-gunmetal-600 dark:text-silver-400">
            Open any product and tick <strong>Featured on homepage</strong> to add it here.
          </p>
        )}
      </section>

      {/* Featured categories */}
      <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm uppercase tracking-[0.16em]">
              Categories on the homepage
            </h2>
            <p className="mt-1 text-xs text-gunmetal-600 dark:text-silver-400">
              {featuredCategories.length} shown in “The Collections”.
            </p>
          </div>
          <Link href="/admin/categories" className="btn-outline btn-sm">
            Manage categories
          </Link>
        </div>

        {featuredCategories.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCategories.map((category) => (
              <li
                key={category.id}
                className="flex items-center gap-3 border border-silver-300 dark:border-white/10 p-3"
              >
                <div className="relative h-12 w-16 shrink-0 overflow-hidden bg-silver-200 dark:bg-gunmetal-800">
                  <Image
                    src={category.image || productImage([])}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gunmetal-900 dark:text-silver-50">{category.name}</p>
                  <p className="text-[11px] text-silver-700 dark:text-silver-500">
                    {category._count.products} products
                  </p>
                </div>
                <Link
                  href={`/admin/categories/${category.id}/edit`}
                  className="shrink-0 text-[11px] uppercase tracking-[0.12em] text-forest-700 dark:text-forest-300 underline"
                >
                  Edit
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border border-dashed border-silver-400 dark:border-white/15 px-4 py-8 text-center text-sm text-gunmetal-600 dark:text-silver-400">
            Tick <strong>Show on homepage</strong> on a category to feature it here.
          </p>
        )}
      </section>
    </div>
  );
}
