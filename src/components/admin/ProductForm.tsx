'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';

import { saveProductAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import ImageUploader from '@/components/admin/ImageUploader';
import SubmitButton from '@/components/admin/SubmitButton';

export type ProductFormValues = {
  id?: string;
  name?: string;
  nameAr?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  price?: string;
  oldPrice?: string | null;
  currency?: string;
  images?: string[];
  sizes?: string[];
  colors?: string[];
  inStock?: boolean;
  featured?: boolean;
  isNew?: boolean;
  sortOrder?: number;
  categoryId?: string;
};

type Props = {
  categories: { id: string; name: string }[];
  values?: ProductFormValues;
  defaultCurrency: string;
  uploadsEnabled: boolean;
};

const SIZE_PRESETS = ['S', 'M', 'L', 'XL', 'XXL'];

export default function ProductForm({
  categories,
  values = {},
  defaultCurrency,
  uploadsEnabled,
}: Props) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveProductAction, null);
  const [uploading, setUploading] = useState(false);
  const isEdit = Boolean(values.id);

  return (
    <form action={formAction} className="space-y-6">
      {values.id ? <input type="hidden" name="id" value={values.id} /> : null}

      <FormMessage state={state} />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main details */}
        <div className="space-y-6 lg:col-span-2">
          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">Product details</h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="name" className="label">
                  Product name *
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  defaultValue={values.name ?? ''}
                  placeholder="Oxford Slim-Fit Shirt"
                  className="input"
                />
              </div>

              <div>
                <label htmlFor="nameAr" className="label">
                  Arabic name (optional)
                </label>
                <input
                  id="nameAr"
                  name="nameAr"
                  dir="rtl"
                  defaultValue={values.nameAr ?? ''}
                  placeholder="قميص أوكسفورد"
                  className="input font-arabic"
                />
              </div>

              <div>
                <label htmlFor="description" className="label">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={6}
                  defaultValue={values.description ?? ''}
                  placeholder="Fabric, fit, care instructions…"
                  className="textarea"
                />
                <p className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">
                  Line breaks are preserved on the product page.
                </p>
              </div>

              <div>
                <label htmlFor="descriptionAr" className="label">
                  Arabic description (optional)
                </label>
                <textarea
                  id="descriptionAr"
                  name="descriptionAr"
                  rows={6}
                  dir="rtl"
                  defaultValue={values.descriptionAr ?? ''}
                  placeholder="الخامة، المقاس، طريقة العناية…"
                  className="textarea font-arabic"
                />
                <p className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">
                  Shown to visitors browsing the site in Arabic. Left empty, they see the English
                  description.
                </p>
              </div>
            </div>
          </section>

          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">Images</h2>
            <ImageUploader
              field="images"
              label="Product gallery"
              multiple
              existing={values.images ?? []}
              onBusyChange={setUploading}
              hint="First image is the cover · up to 10 images"
              disabled={!uploadsEnabled}
              disabledReason="Connect a Vercel Blob store (BLOB_READ_WRITE_TOKEN) to enable uploads."
            />
          </section>

          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">
              Sizes &amp; colours
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="sizes" className="label">
                  Sizes
                </label>
                <input
                  id="sizes"
                  name="sizes"
                  defaultValue={(values.sizes ?? []).join(', ')}
                  placeholder="S, M, L, XL"
                  className="input"
                />
                <p className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">
                  Comma separated. Common: {SIZE_PRESETS.join(', ')}
                </p>
              </div>
              <div>
                <label htmlFor="colors" className="label">
                  Colours
                </label>
                <input
                  id="colors"
                  name="colors"
                  defaultValue={(values.colors ?? []).join(', ')}
                  placeholder="Black, Olive, Sand"
                  className="input"
                />
                <p className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">Comma separated.</p>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">Organisation</h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="categoryId" className="label">
                  Category *
                </label>
                {categories.length === 0 ? (
                  <div className="border border-gold-500/40 bg-gold-400/10 px-3 py-3 text-xs text-gunmetal-700 dark:text-silver-300">
                    No categories yet.{' '}
                    <Link href="/admin/categories/new" className="underline">
                      Create one first
                    </Link>
                    .
                  </div>
                ) : (
                  <select
                    id="categoryId"
                    name="categoryId"
                    required
                    defaultValue={values.categoryId ?? ''}
                    className="select"
                  >
                    <option value="" disabled>
                      Choose a category…
                    </option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label htmlFor="sortOrder" className="label">
                  Sort order
                </label>
                <input
                  id="sortOrder"
                  name="sortOrder"
                  type="number"
                  defaultValue={values.sortOrder ?? 0}
                  className="input"
                />
                <p className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">
                  Lower numbers appear first in the featured showcase.
                </p>
              </div>
            </div>
          </section>

          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">Pricing</h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="price" className="label">
                  Price *
                </label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  defaultValue={values.price ?? ''}
                  placeholder="1200"
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="oldPrice" className="label">
                  Compare-at price
                </label>
                <input
                  id="oldPrice"
                  name="oldPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={values.oldPrice ?? ''}
                  placeholder="1500"
                  className="input"
                />
                <p className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">
                  Shown struck through, with a discount badge.
                </p>
              </div>
              <div>
                <label htmlFor="currency" className="label">
                  Currency
                </label>
                <input
                  id="currency"
                  name="currency"
                  defaultValue={values.currency ?? defaultCurrency}
                  className="input"
                />
              </div>
            </div>
          </section>

          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">Visibility</h2>

            <div className="space-y-3.5">
              {[
                {
                  name: 'inStock',
                  label: 'Available in stock',
                  hint: 'Unchecked shows a “Sold out” badge.',
                  defaultChecked: values.inStock ?? true,
                },
                {
                  name: 'featured',
                  label: 'Featured on homepage',
                  hint: 'Appears in the featured showcase.',
                  defaultChecked: values.featured ?? false,
                },
                {
                  name: 'isNew',
                  label: 'Mark as new arrival',
                  hint: 'Adds a “New” badge.',
                  defaultChecked: values.isNew ?? false,
                },
              ].map((toggle) => (
                <label key={toggle.name} className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    name={toggle.name}
                    defaultChecked={toggle.defaultChecked}
                    className="checkbox mt-0.5"
                  />
                  <span>
                    <span className="block text-sm font-medium text-gunmetal-900 dark:text-silver-50">
                      {toggle.label}
                    </span>
                    <span className="block text-[11px] text-silver-700 dark:text-silver-500">{toggle.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-silver-300 bg-silver-50/95 py-4 backdrop-blur dark:border-white/10 dark:bg-gunmetal-950/95">
        <Link href="/admin/products" className="btn-outline">
          Cancel
        </Link>
        <SubmitButton disabled={uploading} pendingLabel={isEdit ? 'Saving…' : 'Creating…'}>
          {uploading ? 'Waiting for uploads…' : isEdit ? 'Save changes' : 'Create product'}
        </SubmitButton>
      </div>
    </form>
  );
}
