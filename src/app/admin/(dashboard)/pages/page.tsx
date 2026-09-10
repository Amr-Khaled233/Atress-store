import PagesForm from '@/components/admin/PagesForm';
import { getI18n } from '@/lib/i18n/server';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function AdminPagesPage() {
  const [settings, { dict }] = await Promise.all([getSettings(), getI18n()]);
  const t = dict.admin.pages;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
          {t.title}
        </h1>
        <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">{t.subtitle}</p>
      </div>

      <PagesForm
        settings={settings}
        // Shown as placeholders so the shop can see the wording it would replace.
        defaults={{
          aboutIntro: dict.about.intro,
          aboutIntro2: dict.about.intro2,
          contactTitle: dict.contact.title,
          contactText: dict.contact.description,
          contactCardTitle: dict.contact.orderTitle,
          contactCardText: dict.contact.orderText,
        }}
      />
    </div>
  );
}
