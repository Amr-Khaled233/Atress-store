'use client';

import Image from 'next/image';
import { useState } from 'react';

import { useI18n } from '@/components/LocaleProvider';
import { cn, PLACEHOLDER_IMAGE } from '@/lib/utils';

type Props = {
  images: string[];
  name: string;
};

export default function ProductGallery({ images, name }: Props) {
  const { dict } = useI18n();
  const gallery = images.length > 0 ? images : [PLACEHOLDER_IMAGE];
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);

  const step = (direction: 1 | -1) =>
    setActive((current) => (current + direction + gallery.length) % gallery.length);

  return (
    <div className="flex flex-col gap-4">
      <div
        className="group relative aspect-portrait overflow-hidden border border-silver-300 dark:border-white/10 bg-metal dark:bg-gunmetal-800"
        onClick={() => setZoom((value) => !value)}
        role="button"
        tabIndex={0}
        aria-label={dict.product.zoomToggle}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setZoom((value) => !value);
          }
          if (event.key === 'ArrowRight') step(1);
          if (event.key === 'ArrowLeft') step(-1);
        }}
      >
        <Image
          key={gallery[active]}
          src={gallery[active]}
          alt={`${name} — image ${active + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className={cn(
            'animate-fade-in object-cover transition-transform duration-500',
            zoom ? 'scale-[1.7] cursor-zoom-out' : 'cursor-zoom-in',
          )}
        />

        {gallery.length > 1 ? (
          <>
            <button
              type="button"
              aria-label={dict.product.previousImage}
              onClick={(event) => {
                event.stopPropagation();
                step(-1);
              }}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-silver-50/90 text-gunmetal-900 dark:text-silver-50 opacity-0 transition-all hover:bg-forest-700 hover:text-silver-50 group-hover:opacity-100"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              aria-label={dict.product.nextImage}
              onClick={(event) => {
                event.stopPropagation();
                step(1);
              }}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-silver-50/90 text-gunmetal-900 dark:text-silver-50 opacity-0 transition-all hover:bg-forest-700 hover:text-silver-50 group-hover:opacity-100"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              {gallery.map((image, index) => (
                <span
                  key={image}
                  className={cn(
                    'h-1 w-6 transition-colors',
                    index === active ? 'bg-forest-600' : 'bg-silver-50/70',
                  )}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      {gallery.length > 1 ? (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {gallery.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`${index + 1}`}
              aria-current={index === active}
              className={cn(
                'relative aspect-square overflow-hidden border transition-all',
                index === active
                  ? 'border-forest-700 ring-1 ring-forest-700'
                  : 'border-silver-300 dark:border-white/10 opacity-70 hover:opacity-100',
              )}
            >
              <Image src={image} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
