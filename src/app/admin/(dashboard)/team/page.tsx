import AdminUserForm from '@/components/admin/AdminUserForm';
import AdminUserRow from '@/components/admin/AdminUserRow';
import { getCurrentAdmin } from '@/lib/auth';
import { prisma, safeQuery } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminTeamPage() {
  const [admins, current] = await Promise.all([
    safeQuery(
      () =>
        prisma.adminUser.findMany({
          orderBy: { createdAt: 'asc' },
          select: { id: true, name: true, email: true, createdAt: true },
        }),
      [],
    ),
    getCurrentAdmin(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
          Admin accounts
        </h1>
        <p className="mt-2 text-sm text-gunmetal-600 dark:text-silver-400">
          Everyone listed here can sign in and manage the whole store. Add an account, change its
          password, or remove access.
        </p>
      </div>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-sm uppercase tracking-[0.16em]">
            {admins.length} {admins.length === 1 ? 'account' : 'accounts'}
          </h2>
        </div>

        {admins.length === 0 ? (
          <p className="border border-dashed border-silver-400 px-4 py-10 text-center text-sm text-gunmetal-600 dark:border-white/15 dark:text-silver-400">
            No admin accounts found. Run <code className="bg-silver-200 px-1 dark:bg-gunmetal-800">npm run db:seed</code>{' '}
            to create the first one.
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
        <h2 className="mb-1 font-display text-sm uppercase tracking-[0.16em]">Add an admin</h2>
        <p className="mb-6 text-xs text-gunmetal-600 dark:text-silver-400">
          They sign in at <code className="bg-silver-200 px-1 dark:bg-gunmetal-800">/admin</code>{' '}
          with the email and password you set here.
        </p>
        <AdminUserForm />
      </section>

      <section className="border-l-2 border-gold-500 bg-gold-400/10 px-5 py-4 text-xs leading-relaxed text-gunmetal-700 dark:text-silver-300">
        <p className="font-semibold uppercase tracking-[0.1em]">Good to know</p>
        <ul className="mt-2 list-inside list-disc space-y-1">
          <li>Every admin has the same powers. There are no limited roles.</li>
          <li>You cannot remove your own account while signed in, and the last account cannot be removed.</li>
          <li>Removing an account revokes its access immediately, even if that person is signed in.</li>
        </ul>
      </section>
    </div>
  );
}
