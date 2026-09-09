'use client';

import { useActionState, useRef, useState } from 'react';

import { saveBannerAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import ImageUploader from '@/components/admin/ImageUploader';
import SubmitButton from '@/components/admin/SubmitButton';
import { useI18n } from '@/components/LocaleProvider';

export default function BannerForm({ uploadsEnabled }: { uploadsEnabled: boolean }) {
  const { dict } = useI18n();
  const t = dict.admin.homepage;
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
            {t.bannerTitle} *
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
            {t.bannerTitle} · {dict.admin.common.arabic}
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
            {t.bannerSubtitle}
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
            {t.bannerSubtitle} · {dict.admin.common.arabic}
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
            {t.bannerLink}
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
            {dict.admin.productForm.sortOrder}
          </label>
          <input id="banner-sort" name="sortOrder" type="number" defaultValue={0} className="input" />
        </div>
      </div>

      <ImageUploader
        field="image"
label={`${t.bannerImage} *`}
        onBusyChange={setUploading}
hint={t.bannerImageHint}
        disabled={!uploadsEnabled}
disabledReason={dict.admin.upload.blobHint}
      />

      <label className="flex cursor-pointer items-center gap-3">
        <input type="checkbox" name="active" defaultChecked className="checkbox" />
        <span className="text-sm text-gunmetal-800 dark:text-silver-100">{t.bannerActive}</span>
      </label>

      <div className="flex justify-end">
        <SubmitButton disabled={uploading} pendingLabel={dict.admin.common.creating}>
          {uploading ? dict.admin.common.waitingUpload : t.addBannerButton}
        </SubmitButton>
      </div>
    </form>
  );
}
