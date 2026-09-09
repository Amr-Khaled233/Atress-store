import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { logoutAction } from '@/app/admin/actions';
import AdminShell from '@/components/admin/AdminShell';
import { getCurrentAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ATREES Admin',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Middleware already guards these routes; this is the server-side backstop.
  // Reading the row also means a removed admin loses access straight away,
  // rather than staying in until their cookie expires.
  const admin = await getCurrentAdmin();
  // A Server Component cannot clear a cookie, so hand off to the route handler
  // that drops the stale session before showing the login page.
  if (!admin) redirect('/admin/revoked');

  const settings = await getSettings();

  return (
    <AdminShell
      admin={{ name: admin.name, email: admin.email }}
      storeName={settings.storeName}
      logout={logoutAction}
    >
      {children}
    </AdminShell>
  );
}
