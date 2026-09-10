import PasswordForm from '@/components/admin/PasswordForm';
import SettingsForm from '@/components/admin/SettingsForm';
import { getSession } from '@/lib/auth';
import { getI18n } from '@/lib/i18n/server';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const [settings, session, { dict }] = await Promise.all([getSettings(), getSession(), getI18n()]);
  const t = dict.admin.settings;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
          {t.title}
        </h1>
        <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
          {t.subtitle}
        </p>
      </div>

      <SettingsForm settings={settings} />

      <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
        <h2 className="mb-1 font-display text-sm uppercase tracking-[0.16em]">{t.passwordSection}</h2>
        <p className="mb-6 text-xs text-gunmetal-600 dark:text-silver-400">
          {t.signedInAs} <strong dir="ltr">{session?.email}</strong>
        </p>
        <PasswordForm />
      </section>

    </div>
  );
}
