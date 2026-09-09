import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { logoutAction } from '@/app/admin/actions';
import AdminShell from '@/components/admin/AdminShell';
import { getSession } from '@/lib/auth';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — ATREES',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Middleware already guards these routes; this is the server-side backstop.
  const session = await getSession();
  if (!session) redirect('/admin/login');

  const settings = await getSettings();

  return (
    <AdminShell
      admin={{ name: session.name, email: session.email }}
      storeName={settings.storeName}
      logout={logoutAction}
    >
      {children}
    </AdminShell>
  );
}
