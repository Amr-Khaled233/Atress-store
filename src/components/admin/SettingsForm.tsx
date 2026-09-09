'use client';

import { useActionState, useState } from 'react';

import { saveSettingsAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import SubmitButton from '@/components/admin/SubmitButton';
import type { SiteSettings } from '@/lib/settings';
import { normalizeWhatsapp } from '@/lib/utils';

export default function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveSettingsAction, null);
  const [whatsapp, setWhatsapp] = useState(settings.whatsappNumber);
  const [message, setMessage] = useState(settings.whatsappMsg);

  const digits = normalizeWhatsapp(whatsapp);
  const preview = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

  return (
    <form action={formAction} className="space-y-6">
      {/* Preserved homepage content owned by the Homepage page */}
      <input type="hidden" name="heroTitle" value={settings.heroTitle} />
      <input type="hidden" name="heroSubtitle" value={settings.heroSubtitle} />
      <input type="hidden" name="heroImage" value={settings.heroImage ?? ''} />
      <input type="hidden" name="heroCtaText" value={settings.heroCtaText} />
      <input type="hidden" name="heroCtaLink" value={settings.heroCtaLink} />
      <input type="hidden" name="aboutTitle" value={settings.aboutTitle} />
      <input type="hidden" name="aboutText" value={settings.aboutText} />

      <FormMessage state={state} />

      {/* WhatsApp */}
      <section className="border border-silver-300 bg-white p-5 shadow-card sm:p-6">
        <h2 className="mb-1 font-display text-sm uppercase tracking-[0.16em]">WhatsApp ordering</h2>
        <p className="mb-6 text-xs text-gunmetal-600">
          This number powers the floating button, the product enquiry buttons and every WhatsApp link
          on the site.
        </p>

        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <label htmlFor="whatsappNumber" className="label">
              WhatsApp number * (with country code, digits only)
            </label>
            <input
              id="whatsappNumber"
              name="whatsappNumber"
              required
              value={whatsapp}
              onChange={(event) => setWhatsapp(event.target.value)}
              placeholder="201234567890"
              inputMode="tel"
              className="input"
            />
            <p className="mt-1.5 text-[11px] text-silver-700">
              Egypt example: 20 + 1012345678 → <code>201012345678</code>. No “+”, spaces or dashes
              needed — they are stripped automatically.
            </p>
          </div>

          <div>
            <label htmlFor="whatsappMsg" className="label">
              Default message
            </label>
            <textarea
              id="whatsappMsg"
              name="whatsappMsg"
              rows={3}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="textarea"
            />
            <p className="mt-1.5 text-[11px] text-silver-700">
              Pre-filled in the visitor&apos;s chat. Product pages add the product details
              automatically.
            </p>
          </div>
        </div>

        <div className="mt-5 border border-silver-300 bg-silver-100 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gunmetal-600">
            Link preview
          </p>
          <p className="mt-2 break-all text-xs text-gunmetal-700">{preview}</p>
          {digits.length < 8 ? (
            <p className="mt-2 text-xs font-medium text-red-700">
              This number looks too short — include the country code.
            </p>
          ) : (
            <a
              href={preview}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp btn-sm mt-3"
            >
              Test this link
            </a>
          )}
        </div>
      </section>

      {/* Store identity */}
      <section className="border border-silver-300 bg-white p-5 shadow-card sm:p-6">
        <h2 className="mb-6 font-display text-sm uppercase tracking-[0.16em]">Store identity</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="storeName" className="label">
              Store name
            </label>
            <input id="storeName" name="storeName" defaultValue={settings.storeName} className="input" />
          </div>
          <div>
            <label htmlFor="tagline" className="label">
              Tagline
            </label>
            <input id="tagline" name="tagline" defaultValue={settings.tagline} className="input" />
          </div>
          <div>
            <label htmlFor="currency" className="label">
              Default currency
            </label>
            <input id="currency" name="currency" defaultValue={settings.currency} className="input" />
            <p className="mt-1.5 text-[11px] text-silver-700">
              Used for new products (e.g. EGP, SAR, AED, USD).
            </p>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="border border-silver-300 bg-white p-5 shadow-card sm:p-6">
        <h2 className="mb-6 font-display text-sm uppercase tracking-[0.16em]">Contact details</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="phone" className="label">
              Phone
            </label>
            <input id="phone" name="phone" defaultValue={settings.phone ?? ''} className="input" />
          </div>
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={settings.email ?? ''}
              className="input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="address" className="label">
              Address
            </label>
            <input id="address" name="address" defaultValue={settings.address ?? ''} className="input" />
          </div>
        </div>
      </section>

      {/* Social */}
      <section className="border border-silver-300 bg-white p-5 shadow-card sm:p-6">
        <h2 className="mb-6 font-display text-sm uppercase tracking-[0.16em]">Social links</h2>

        <div className="grid gap-5 sm:grid-cols-3">
          {[
            { name: 'facebook', label: 'Facebook', value: settings.facebook },
            { name: 'instagram', label: 'Instagram', value: settings.instagram },
            { name: 'tiktok', label: 'TikTok', value: settings.tiktok },
          ].map((social) => (
            <div key={social.name}>
              <label htmlFor={social.name} className="label">
                {social.label}
              </label>
              <input
                id={social.name}
                name={social.name}
                type="url"
                defaultValue={social.value ?? ''}
                placeholder={`https://${social.name}.com/atrees`}
                className="input"
              />
            </div>
          ))}
        </div>
      </section>

      <div className="sticky bottom-0 flex justify-end border-t border-silver-300 bg-silver-50/95 py-4 backdrop-blur">
        <SubmitButton>Save settings</SubmitButton>
      </div>
    </form>
  );
}
