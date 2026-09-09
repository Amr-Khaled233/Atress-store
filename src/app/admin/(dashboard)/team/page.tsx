import AdminUserForm from '@/components/admin/AdminUserForm';
import AdminUserRow from '@/components/admin/AdminUserRow';
import { getCurrentAdmin } from '@/lib/auth';
import { prisma, safeQuery } from '@/lib/db';
import { getI18n } from '@/lib/i18n/server';

export const dynamic = 'force-dynamic';

export default async function AdminTeamPage() {
  const [admins, current, { dict }] = await Promise.all([
    safeQuery(
      () =>
        prisma.adminUser.findMany({
          orderBy: { createdAt: 'asc' },
          select: { id: true, name: true, email: true, createdAt: true },
        }),
      [],
    ),
    getCurrentAdmin(),
    getI18n(),
  ]);

  const t = dict.admin.team;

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

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-sm uppercase tracking-[0.16em]">
            {admins.length} {dict.admin.common.accounts}
          </h2>
        </div>

        {admins.length === 0 ? (
          <p className="border border-dashed border-silver-400 px-4 py-10 text-center text-sm text-gunmetal-600 dark:border-white/15 dark:text-silver-400">
            {t.noneFound}
          </p>
        ) : (
          <ul className="space-y-3">
            {admins.map((admin) => (
              <AdminUserRow
                key={admin.id}
                admin={{
                  id: admin.id,
                  name: admin.name,
                  email: admin.email,
                  createdAt: admin.createdAt.toISOString(),
                }}
                isSelf={admin.id === current?.id}
                isOnlyAdmin={admins.length <= 1}
              />
            ))}
          </ul>
        )}
      </section>

      <section className="border border-silver-300 bg-white p-5 shadow-card dark:border-white/10 dark:bg-gunmetal-900 sm:p-6">
        <h2 className="mb-1 font-display text-sm uppercase tracking-[0.16em]">{t.addTitle}</h2>
        <p className="mb-6 text-xs text-gunmetal-600 dark:text-silver-400">
          {t.addHint}
        </p>
        <AdminUserForm />
      </section>

      <section className="border-l-2 border-gold-500 bg-gold-400/10 px-5 py-4 text-xs leading-relaxed text-gunmetal-700 dark:text-silver-300">
        <p className="font-semibold uppercase tracking-[0.1em]">{t.goodToKnow}</p>
        <ul className="mt-2 list-inside list-disc space-y-1">
          <li>{t.note1}</li>
          <li>{t.note2}</li>
          <li>{t.note3}</li>
        </ul>
      </section>
    </div>
  );
}
