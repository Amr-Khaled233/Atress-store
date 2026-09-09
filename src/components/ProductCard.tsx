import Image from 'next/image';
import Link from 'next/link';

import { localized } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import type { ProductCard as ProductCardType } from '@/lib/queries';
import { cn, formatPrice, productImage } from '@/lib/utils';

type Props = {
  product: ProductCardType;
  priority?: boolean;
  className?: string;
};

export default async function ProductCard({ product, priority = false, className }: Props) {
  const { dict, locale } = await getI18n();

  const discount =
    product.oldPrice && Number(product.oldPrice) > Number(product.price)
      ? Math.round((1 - Number(product.price) / Number(product.oldPrice)) * 100)
      : 0;

  return (
    <article className={cn('group relative hover-lift', className)}>
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-portrait overflow-hidden bg-metal dark:bg-gunmetal-800">
          <Image
            src={productImage(product.images)}
            alt={localized(product.name, product.nameAr, locale)}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={cn(
              'object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]',
              !product.inStock && 'opacity-70 grayscale-[45%]',
            )}
          />

          {/* Second image cross-fade on hover */}
          {product.images.length > 1 ? (
            <Image
              src={product.images[1]}
              alt=""
              aria-hidden="true"
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          ) : null}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-gunmetal-950/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          <div className="absolute left-0 top-3 flex flex-col gap-1.5">
            {product.isNew ? (
              <span className="badge bg-forest-700 text-silver-50">{dict.common.new}</span>
            ) : null}
            {discount > 0 ? (
              <span className="badge bg-gold-500 text-gunmetal-900">-{discount}%</span>
            ) : null}
            {!product.inStock ? (
              <span className="badge bg-gunmetal-900 text-silver-50">{dict.common.soldOut}</span>
            ) : null}
          </div>

          <span className="absolute bottom-0 left-0 right-0 translate-y-full bg-gunmetal-900/95 py-3 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-silver-50 transition-transform duration-300 group-hover:translate-y-0">
            {dict.common.viewDetails}
          </span>
        </div>

        <div className="pt-4">
          {product.category ? (
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-silver-700 dark:text-silver-500">
              {localized(product.category.name, product.category.nameAr, locale)}
            </p>
          ) : null}

          <h3 className="mt-1.5 font-display text-base font-semibold uppercase leading-snug tracking-wide text-gunmetal-900 dark:text-silver-50 transition-colors group-hover:text-forest-700">
            {localized(product.name, product.nameAr, locale)}
          </h3>

          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-lg font-bold text-forest-700 dark:text-forest-300">
              {formatPrice(product.price, product.currency)}
            </span>
            {discount > 0 ? (
              <span className="text-xs text-silver-600 dark:text-silver-500 line-through">
                {formatPrice(product.oldPrice!, product.currency)}
              </span>
            ) : null}
          </div>
        </div>
      </Link>
    </article>
  );
}
