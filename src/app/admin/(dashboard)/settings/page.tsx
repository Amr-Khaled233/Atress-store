import PasswordForm from '@/components/admin/PasswordForm';
import SettingsForm from '@/components/admin/SettingsForm';
import { getSession } from '@/lib/auth';
import { blobConfigured } from '@/lib/blob';
import { hasDatabase } from '@/lib/db';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const [settings, session] = await Promise.all([getSettings(), getSession()]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
          WhatsApp number, store identity, contact details and your admin password.
        </p>
      </div>

      <SettingsForm settings={settings} />

      <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
        <h2 className="mb-1 font-display text-sm uppercase tracking-[0.16em]">Admin password</h2>
        <p className="mb-6 text-xs text-gunmetal-600 dark:text-silver-400">
          Signed in as <strong>{session?.email}</strong>.
        </p>
        <PasswordForm />
      </section>

      <section className="border border-silver-300 dark:border-white/10 bg-white dark:bg-gunmetal-900 p-5 shadow-card sm:p-6">
        <h2 className="mb-5 font-display text-sm uppercase tracking-[0.16em]">System status</h2>

        <dl className="grid gap-4 sm:grid-cols-2">
          {[
            {
              label: 'Database (Postgres)',
              ok: hasDatabase,
              okText: 'Connected via DATABASE_URL',
              badText: 'DATABASE_URL is not set',
            },
            {
              label: 'Image storage (Vercel Blob)',
              ok: blobConfigured,
              okText: 'BLOB_READ_WRITE_TOKEN present',
              badText: 'Uploads disabled — token missing',
            },
            {
              label: 'Session secret',
              ok: Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16),
              okText: 'AUTH_SECRET configured',
              badText: 'AUTH_SECRET missing or too short',
            },
            {
              label: 'Environment',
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
