import PasswordForm from '@/components/admin/PasswordForm';
import SettingsForm from '@/components/admin/SettingsForm';
import { getSession } from '@/lib/auth';
import { blobConfigured } from '@/lib/blob';
import { hasDatabase } from '@/lib/db';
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

      <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
        <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">{t.systemStatus}</h2>

        <dl className="grid gap-4 sm:grid-cols-2">
          {[
            {
              label: t.database,
              ok: hasDatabase,
              okText: t.dbOk,
              badText: t.dbBad,
            },
            {
              label: t.storage,
              ok: blobConfigured,
              okText: t.storageOk,
              badText: t.storageBad,
            },
            {
              label: t.secret,
              ok: Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16),
              okText: t.secretOk,
              badText: t.secretBad,
            },
            {
              label: t.environment,
              ok: true,
              okText: process.env.NODE_ENV === 'production' ? 'Production' : 'Development',
              badText: '',
            },
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-3 border border-silver-300 dark:border-white/10 p-4">
              <span
                className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                  item.ok ? 'bg-forest-600' : 'bg-red-600'
                }`}
              />
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-silver-700 dark:text-silver-500">
                  {item.label}
                </dt>
                <dd className="mt-1 text-sm text-gunmetal-800 dark:text-silver-100">
                  {item.ok ? item.okText : item.badText}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
