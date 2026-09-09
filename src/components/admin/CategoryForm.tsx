'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';

import { saveCategoryAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import ImageUploader from '@/components/admin/ImageUploader';
import SubmitButton from '@/components/admin/SubmitButton';
import { useI18n } from '@/components/LocaleProvider';

export type CategoryFormValues = {
  id?: string;
  name?: string;
  nameAr?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  image?: string | null;
  featured?: boolean;
  sortOrder?: number;
};

type Props = {
  values?: CategoryFormValues;
  uploadsEnabled: boolean;
};

export default function CategoryForm({ values = {}, uploadsEnabled }: Props) {
  const { dict } = useI18n();
  const t = dict.admin.categories;
  const c = dict.admin.common;
  const [state, formAction] = useActionState<ActionState, FormData>(saveCategoryAction, null);
  const [uploading, setUploading] = useState(false);
  const isEdit = Boolean(values.id);

  return (
    <form action={formAction} className="space-y-6">
      {values.id ? <input type="hidden" name="id" value={values.id} /> : null}

      <FormMessage state={state} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">
              {t.details}
            </h2>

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
                  placeholder="Shirts"
                  className="input"
                />
                <p className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">
                  {t.nameHint}
                </p>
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
                  placeholder="قمصان"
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
                  rows={4}
                  defaultValue={values.description ?? ''}
                  placeholder="Crisp cottons and structured collars for every occasion."
                  className="textarea"
                />
              </div>

              <div>
                <label htmlFor="descriptionAr" className="label">
                  {t.descriptionAr}
                </label>
                <textarea
                  id="descriptionAr"
                  name="descriptionAr"
                  rows={4}
                  dir="rtl"
                  defaultValue={values.descriptionAr ?? ''}
                  placeholder="أقطان ناعمة وياقات مضبوطة لكل المناسبات."
                  className="textarea font-arabic"
                />
              </div>
            </div>
          </section>

          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">{t.coverImage}</h2>
            <ImageUploader
              field="image"
label={t.categoryImage}
              existing={values.image ? [values.image] : []}
              onBusyChange={setUploading}
hint={t.imageHint}
              disabled={!uploadsEnabled}
disabledReason={dict.admin.upload.blobHint}
            />
          </section>
        </div>

        <div className="space-y-6">
          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">{t.display}</h2>

            <div className="space-y-5">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={values.featured ?? true}
                  className="checkbox mt-0.5"
                />
                <span>
                  <span className="block text-sm font-medium text-gunmetal-900 dark:text-silver-50">
                    {t.showOnHomepage}
                  </span>
                  <span className="block text-[11px] text-silver-700 dark:text-silver-500">
                    {t.showHint}
                  </span>
                </span>
              </label>

              <div>
                <label htmlFor="sortOrder" className="label">
                  {dict.admin.productForm.sortOrder}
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
        </div>
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-silver-300 bg-silver-50/95 py-4 backdrop-blur dark:border-white/10 dark:bg-gunmetal-950/95">
        <Link href="/admin/categories" className="btn-outline">
          {c.cancel}
        </Link>
        <SubmitButton disabled={uploading} pendingLabel={isEdit ? c.saving : c.creating}>
          {uploading ? c.waitingUpload : isEdit ? c.save : t.createCategory}
        </SubmitButton>
      </div>
    </form>
  );
}
