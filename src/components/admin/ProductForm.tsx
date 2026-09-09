'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';

import { saveProductAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import ImageUploader from '@/components/admin/ImageUploader';
import SubmitButton from '@/components/admin/SubmitButton';
import { useI18n } from '@/components/LocaleProvider';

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
  const { dict } = useI18n();
  const t = dict.admin.productForm;
  const c = dict.admin.common;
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
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">{t.details}</h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="name" className="label">
                  {t.name} *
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
                  {t.nameAr}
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
                  {t.description}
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
                  {t.descriptionHint}
                </p>
              </div>

              <div>
                <label htmlFor="descriptionAr" className="label">
                  {t.descriptionAr}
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
                  {t.descriptionArHint}
                </p>
              </div>
            </div>
          </section>

          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">{t.images}</h2>
            <ImageUploader
              field="images"
label={t.gallery}
              multiple
              existing={values.images ?? []}
              onBusyChange={setUploading}
hint={t.galleryHint}
              disabled={!uploadsEnabled}
disabledReason={dict.admin.upload.blobHint}
            />
          </section>

          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">
              {t.sizesColours}
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="sizes" className="label">
                  {t.sizes}
                </label>
                <input
                  id="sizes"
                  name="sizes"
                  defaultValue={(values.sizes ?? []).join(', ')}
                  placeholder="S, M, L, XL"
                  className="input"
                />
                <p className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">
                  {t.commaSeparated} {SIZE_PRESETS.join(', ')}
                </p>
              </div>
              <div>
                <label htmlFor="colors" className="label">
                  {t.colours}
                </label>
                <input
                  id="colors"
                  name="colors"
                  defaultValue={(values.colors ?? []).join(', ')}
                  placeholder="Black, Olive, Sand"
                  className="input"
                />
                <p className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">{t.commaSeparated}</p>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">{t.organisation}</h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="categoryId" className="label">
                  {dict.admin.products.colCategory} *
                </label>
                {categories.length === 0 ? (
                  <div className="border border-gold-500/40 bg-gold-400/10 px-3 py-3 text-xs text-gunmetal-700 dark:text-silver-300">
                    {t.noCategories}{' '}
                    <Link href="/admin/categories/new" className="underline">
                      {t.createOneFirst}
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
                      {t.chooseCategory}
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
                  {t.sortOrder}
                </label>
                <input
                  id="sortOrder"
                  name="sortOrder"
                  type="number"
                  defaultValue={values.sortOrder ?? 0}
                  className="input"
                />
                <p className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">
                  {t.sortHint}
                </p>
              </div>
            </div>
          </section>

          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">{t.pricing}</h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="price" className="label">
                  {t.price} *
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
                  {t.comparePrice}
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
                  {t.compareHint}
                </p>
              </div>
              <div>
                <label htmlFor="currency" className="label">
                  {t.currency}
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
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">{t.visibility}</h2>

            <div className="space-y-3.5">
              {[
                {
                  name: 'inStock',
                  label: t.inStock,
                  hint: t.inStockHint,
                  defaultChecked: values.inStock ?? true,
                },
                {
                  name: 'featured',
                  label: t.featured,
                  hint: t.featuredHint,
                  defaultChecked: values.featured ?? false,
                },
                {
                  name: 'isNew',
                  label: t.isNew,
                  hint: t.isNewHint,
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
          {c.cancel}
        </Link>
        <SubmitButton disabled={uploading} pendingLabel={isEdit ? c.saving : c.creating}>
          {uploading ? c.waitingUpload : isEdit ? c.save : t.createProduct}
        </SubmitButton>
      </div>
    </form>
  );
}
