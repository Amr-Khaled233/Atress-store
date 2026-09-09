'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';

import { saveCategoryAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import ImageUploader from '@/components/admin/ImageUploader';
import SubmitButton from '@/components/admin/SubmitButton';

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
              Category details
            </h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="name" className="label">
                  Category name *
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
                  The storefront URL is generated from this name.
                </p>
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
                  placeholder="قمصان"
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
                  rows={4}
                  defaultValue={values.description ?? ''}
                  placeholder="Crisp cottons and structured collars for every occasion."
                  className="textarea"
                />
              </div>

              <div>
                <label htmlFor="descriptionAr" className="label">
                  Arabic description (optional)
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
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">Cover image</h2>
            <ImageUploader
              field="image"
              label="Category image"
              existing={values.image ? [values.image] : []}
              onBusyChange={setUploading}
              hint="Portrait images (3:4) look best on the category cards."
              disabled={!uploadsEnabled}
              disabledReason="Connect a Vercel Blob store (BLOB_READ_WRITE_TOKEN) to enable uploads."
            />
          </section>
        </div>

        <div className="space-y-6">
          <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card">
            <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">Display</h2>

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
                    Show on homepage
                  </span>
                  <span className="block text-[11px] text-silver-700 dark:text-silver-500">
                    Featured categories appear in “The Collections”.
                  </span>
                </span>
              </label>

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
                  Lower numbers come first everywhere the categories are listed.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-silver-300 bg-silver-50/95 py-4 backdrop-blur dark:border-white/10 dark:bg-gunmetal-950/95">
        <Link href="/admin/categories" className="btn-outline">
          Cancel
        </Link>
        <SubmitButton disabled={uploading} pendingLabel={isEdit ? 'Saving…' : 'Creating…'}>
          {uploading ? 'Waiting for upload…' : isEdit ? 'Save changes' : 'Create category'}
        </SubmitButton>
      </div>
    </form>
  );
}
