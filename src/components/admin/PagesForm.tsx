'use client';

import { useActionState } from 'react';

import { savePagesAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import Repeater from '@/components/admin/Repeater';
import SubmitButton from '@/components/admin/SubmitButton';
import { useI18n } from '@/components/LocaleProvider';
import type { SiteSettings } from '@/lib/settings';

type Props = {
  settings: SiteSettings;
  /** Built-in wording, shown as the placeholder when a field is still empty. */
  defaults: {
    aboutIntro: string;
    aboutIntro2: string;
    contactTitle: string;
    contactText: string;
    contactCardTitle: string;
    contactCardText: string;
  };
};

export default function PagesForm({ settings, defaults }: Props) {
  const { dict } = useI18n();
  const t = dict.admin.pages;
  const c = dict.admin.common;
  const [state, formAction] = useActionState<ActionState, FormData>(savePagesAction, null);

  const pillarFields = [
    { key: 'title', label: t.blockTitle },
    { key: 'titleAr', label: `${t.blockTitle} · ${c.arabic}`, arabic: true },
    { key: 'text', label: t.blockText, multiline: true },
    { key: 'textAr', label: `${t.blockText} · ${c.arabic}`, arabic: true, multiline: true },
  ];

  const statFields = [
    { key: 'value', label: t.statValue },
    { key: 'valueAr', label: `${t.statValue} · ${c.arabic}`, arabic: true },
    { key: 'label', label: t.statLabel },
    { key: 'labelAr', label: `${t.statLabel} · ${c.arabic}`, arabic: true },
  ];

  const pair = (
    name: string,
    label: string,
    value: string | null,
    placeholder: string,
    multiline = false,
  ) => (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor={name} className="label">
          {label}
        </label>
        {multiline ? (
          <textarea id={name} name={name} rows={4} defaultValue={value ?? ''} placeholder={placeholder} className="textarea" />
        ) : (
          <input id={name} name={name} defaultValue={value ?? ''} placeholder={placeholder} className="input" />
        )}
      </div>
      <div>
        <label htmlFor={`${name}Ar`} className="label">
          {label} · {c.arabic}
        </label>
        {multiline ? (
          <textarea
            id={`${name}Ar`}
            name={`${name}Ar`}
            rows={4}
            dir="rtl"
            defaultValue={(settings[`${name}Ar` as keyof SiteSettings] as string | null) ?? ''}
            className="textarea font-arabic"
          />
        ) : (
          <input
            id={`${name}Ar`}
            name={`${name}Ar`}
            dir="rtl"
            defaultValue={(settings[`${name}Ar` as keyof SiteSettings] as string | null) ?? ''}
            className="input font-arabic"
          />
        )}
      </div>
    </div>
  );

  return (
    <form action={formAction} className="space-y-6">
      <FormMessage state={state} />

      <p className="border-s-2 border-gold-500 bg-gold-400/10 px-4 py-3 text-xs leading-relaxed text-gunmetal-700 dark:text-silver-300">
        {t.emptyNote}
      </p>

      {/* ---------------------------------------------------------- About */}
      <section className="border border-silver-300 bg-white p-5 shadow-card dark:border-white/10 dark:bg-gunmetal-900 sm:p-6">
        <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">{t.aboutSection}</h2>

        <div className="space-y-5">
          {pair('aboutTitle', t.pageTitle, settings.aboutTitle, '')}
          {pair('aboutText', t.lead, settings.aboutText, '', true)}
          {pair('aboutIntro', t.paragraph1, settings.aboutIntro, defaults.aboutIntro, true)}
          {pair('aboutIntro2', t.paragraph2, settings.aboutIntro2, defaults.aboutIntro2, true)}
        </div>

        <div className="mt-8">
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gunmetal-600 dark:text-silver-400">
            {t.pillars}
          </h3>
          <p className="mb-4 text-xs text-gunmetal-600 dark:text-silver-400">{t.pillarsHint}</p>
          <Repeater
            name="aboutPillars"
            fields={pillarFields}
            rows={settings.aboutPillars ?? []}
            addLabel={t.addBlock}
            itemLabel={t.block}
          />
        </div>

        <div className="mt-8">
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gunmetal-600 dark:text-silver-400">
            {t.stats}
          </h3>
          <p className="mb-4 text-xs text-gunmetal-600 dark:text-silver-400">{t.statsHint}</p>
          <Repeater
            name="aboutStats"
            fields={statFields}
            rows={settings.aboutStats ?? []}
            addLabel={t.addBlock}
            itemLabel={t.block}
            max={4}
          />
        </div>
      </section>

      {/* -------------------------------------------------------- Contact */}
      <section className="border border-silver-300 bg-white p-5 shadow-card dark:border-white/10 dark:bg-gunmetal-900 sm:p-6">
        <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">{t.contactSection}</h2>

        <div className="space-y-5">
          {pair('contactTitle', t.pageTitle, settings.contactTitle, defaults.contactTitle)}
          {pair('contactText', t.pageSubtitle, settings.contactText, defaults.contactText, true)}
          {pair('contactCardTitle', t.cardTitle, settings.contactCardTitle, defaults.contactCardTitle)}
          {pair('contactCardText', t.cardText, settings.contactCardText, defaults.contactCardText, true)}
        </div>
      </section>

      {/* ----------------------------------------------------------- Home */}
      <section className="border border-silver-300 bg-white p-5 shadow-card dark:border-white/10 dark:bg-gunmetal-900 sm:p-6">
        <h2 className="mb-1 font-display text-sm uppercase tracking-[0.16em]">{t.homeSection}</h2>
        <p className="mb-4 text-xs text-gunmetal-600 dark:text-silver-400">{t.featuresHint}</p>
        <Repeater
          name="homeFeatures"
          fields={pillarFields}
          rows={settings.homeFeatures ?? []}
          addLabel={t.addBlock}
          itemLabel={t.block}
        />
      </section>

      <div className="sticky bottom-0 flex justify-end border-t border-silver-300 bg-silver-50/95 py-4 backdrop-blur dark:border-white/10 dark:bg-gunmetal-950/95">
        <SubmitButton>{t.save}</SubmitButton>
      </div>
    </form>
  );
}
