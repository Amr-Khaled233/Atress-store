'use client';

import { useActionState, useState } from 'react';

import { saveSettingsAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import ImageUploader from '@/components/admin/ImageUploader';
import SubmitButton from '@/components/admin/SubmitButton';
import type { SiteSettings } from '@/lib/settings';

type Props = {
  settings: SiteSettings;
  uploadsEnabled: boolean;
};

/**
 * Homepage content editor. It posts to the same settings action as the settings
 * page, so hidden fields carry the values this form does not expose.
 */
export default function HomepageForm({ settings, uploadsEnabled }: Props) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveSettingsAction, null);
  const [uploading, setUploading] = useState(false);

  return (
    <form action={formAction} className="space-y-6">
      {/* Preserved settings owned by the Settings page */}
      <input type="hidden" name="storeName" value={settings.storeName} />
      <input type="hidden" name="tagline" value={settings.tagline} />
      <input type="hidden" name="taglineAr" value={settings.taglineAr ?? ''} />
      <input type="hidden" name="whatsappNumber" value={settings.whatsappNumber} />
      <input type="hidden" name="whatsappCountry" value={settings.whatsappCountry} />
      <input type="hidden" name="whatsappMsg" value={settings.whatsappMsg} />
      <input type="hidden" name="whatsappMsgAr" value={settings.whatsappMsgAr ?? ''} />
      <input type="hidden" name="phone" value={settings.phone ?? ''} />
      <input type="hidden" name="email" value={settings.email ?? ''} />
      <input type="hidden" name="address" value={settings.address ?? ''} />
      <input type="hidden" name="addressAr" value={settings.addressAr ?? ''} />
      <input type="hidden" name="facebook" value={settings.facebook ?? ''} />
      <input type="hidden" name="instagram" value={settings.instagram ?? ''} />
      <input type="hidden" name="tiktok" value={settings.tiktok ?? ''} />
      <input type="hidden" name="currency" value={settings.currency} />

      <FormMessage state={state} />

      <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
        <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">Hero section</h2>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-5">
            <div>
              <label htmlFor="heroTitle" className="label">
                Headline
              </label>
              <input
                id="heroTitle"
                name="heroTitle"
                defaultValue={settings.heroTitle}
                className="input"
              />
            </div>

            <div>
              <label htmlFor="heroTitleAr" className="label">
                Headline · Arabic
              </label>
              <input
                id="heroTitleAr"
                name="heroTitleAr"
                dir="rtl"
                defaultValue={settings.heroTitleAr ?? ''}
                placeholder="ارتقِ بأناقتك اليومية"
                className="input font-arabic"
              />
            </div>

            <div>
              <label htmlFor="heroSubtitle" className="label">
                Sub-headline
              </label>
              <textarea
                id="heroSubtitle"
                name="heroSubtitle"
                rows={3}
                defaultValue={settings.heroSubtitle}
                className="textarea"
              />
            </div>

            <div>
              <label htmlFor="heroSubtitleAr" className="label">
                Sub-headline · Arabic
              </label>
              <textarea
                id="heroSubtitleAr"
                name="heroSubtitleAr"
                rows={3}
                dir="rtl"
                defaultValue={settings.heroSubtitleAr ?? ''}
                placeholder="أزياء رجالية فاخرة مختارة بعناية للرجل العصري."
                className="textarea font-arabic"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="heroCtaText" className="label">
                  Button text
                </label>
                <input
                  id="heroCtaText"
                  name="heroCtaText"
                  defaultValue={settings.heroCtaText}
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="heroCtaTextAr" className="label">
                  Button text · Arabic
                </label>
                <input
                  id="heroCtaTextAr"
                  name="heroCtaTextAr"
                  dir="rtl"
                  defaultValue={settings.heroCtaTextAr ?? ''}
                  placeholder="تسوق المجموعة"
                  className="input font-arabic"
                />
              </div>
              <div>
                <label htmlFor="heroCtaLink" className="label">
                  Button link
                </label>
                <input
                  id="heroCtaLink"
                  name="heroCtaLink"
                  defaultValue={settings.heroCtaLink}
                  placeholder="/products"
                  className="input"
                />
              </div>
            </div>
          </div>

          <ImageUploader
            field="heroImage"
            label="Hero background image"
            existing={settings.heroImage ? [settings.heroImage] : []}
            onBusyChange={setUploading}
            hint="Wide, dark images work best (1920×1080 or larger). Without one, the brand gradient is used."
            disabled={!uploadsEnabled}
            disabledReason="Connect a Vercel Blob store (BLOB_READ_WRITE_TOKEN) to enable uploads."
          />
        </div>
      </section>

      <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
        <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">About block</h2>

        <div className="space-y-5">
          <div>
            <label htmlFor="aboutTitle" className="label">
              Title
            </label>
            <input
              id="aboutTitle"
              name="aboutTitle"
              defaultValue={settings.aboutTitle}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="aboutTitleAr" className="label">
              Title · Arabic
            </label>
            <input
              id="aboutTitleAr"
              name="aboutTitleAr"
              dir="rtl"
              defaultValue={settings.aboutTitleAr ?? ''}
              placeholder="مصنوعة للرجل العصري"
              className="input font-arabic"
            />
          </div>

          <div>
            <label htmlFor="aboutText" className="label">
              Text
            </label>
            <textarea
              id="aboutText"
              name="aboutText"
              rows={5}
              defaultValue={settings.aboutText}
              className="textarea"
            />
            <p className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">
              Shown on the homepage and in the footer.
            </p>
          </div>

          <div>
            <label htmlFor="aboutTextAr" className="label">
              Text · Arabic
            </label>
            <textarea
              id="aboutTextAr"
              name="aboutTextAr"
              rows={5}
              dir="rtl"
              defaultValue={settings.aboutTextAr ?? ''}
              placeholder="ATREES بتجمع بين الأناقة الكلاسيكية وروح الستريت وير العصرية…"
              className="textarea font-arabic"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <SubmitButton disabled={uploading}>
          {uploading ? 'Waiting for upload…' : 'Save homepage'}
        </SubmitButton>
      </div>
    </form>
  );
}
