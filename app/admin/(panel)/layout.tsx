import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/AdminShell';
import { MpBanner } from '@/components/MpBanner';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!getSession()) redirect('/admin/login');
  return (
    <AdminShell>
      <MpBanner />
      {children}
    </AdminShell>
  );
}
