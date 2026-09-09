'use client';

import { useActionState, useRef, useState } from 'react';

import { saveBannerAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import ImageUploader from '@/components/admin/ImageUploader';
import SubmitButton from '@/components/admin/SubmitButton';

export default function BannerForm({ uploadsEnabled }: { uploadsEnabled: boolean }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveBannerAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const [uploading, setUploading] = useState(false);

  // Clear the fields once a banner has been added.
  if (state?.success && formRef.current) formRef.current.reset();

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      <FormMessage state={state} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="banner-title" className="label">
            Title *
          </label>
          <input
            id="banner-title"
            name="title"
            required
            placeholder="Winter Collection"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="banner-title-ar" className="label">
            Title · Arabic
          </label>
          <input
            id="banner-title-ar"
            name="titleAr"
            dir="rtl"
            placeholder="مجموعة الشتاء"
            className="input font-arabic"
          />
        </div>
        <div>
          <label htmlFor="banner-subtitle" className="label">
            Subtitle
          </label>
          <input
            id="banner-subtitle"
            name="subtitle"
            placeholder="Heavyweight coats and knits"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="banner-subtitle-ar" className="label">
            Subtitle · Arabic
          </label>
          <input
            id="banner-subtitle-ar"
            name="subtitleAr"
            dir="rtl"
            placeholder="معاطف ثقيلة وتريكو"
            className="input font-arabic"
          />
        </div>
        <div>
          <label htmlFor="banner-link" className="label">
            Link
          </label>
          <input
            id="banner-link"
            name="link"
            placeholder="/category/jackets"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="banner-sort" className="label">
            Sort order
          </label>
          <input id="banner-sort" name="sortOrder" type="number" defaultValue={0} className="input" />
        </div>
      </div>

      <ImageUploader
        field="image"
        label="Banner image *"
        onBusyChange={setUploading}
        hint="Wide images (16:9), 1600×900 or larger."
        disabled={!uploadsEnabled}
        disabledReason="Connect a Vercel Blob store (BLOB_READ_WRITE_TOKEN) to enable uploads."
      />

      <label className="flex cursor-pointer items-center gap-3">
        <input type="checkbox" name="active" defaultChecked className="checkbox" />
        <span className="text-sm text-gunmetal-800 dark:text-silver-100">Show this banner on the homepage</span>
      </label>

      <div className="flex justify-end">
        <SubmitButton disabled={uploading} pendingLabel="Adding…">
          {uploading ? 'Waiting for upload…' : 'Add banner'}
        </SubmitButton>
      </div>
    </form>
  );
}
