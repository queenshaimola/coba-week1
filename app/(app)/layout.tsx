import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import Sidebar from '@/components/Sidebar';

// Membaca cookie = data request-time, jadi harus di dalam <Suspense> (Cache Components).
async function Shell({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/login');
  return (
    <div className="flex min-h-screen flex-1 flex-col md:flex-row">
      <Sidebar name={session.name} role={session.role} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-slate-500">Memuat...</p>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
