import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase';
import { getSession } from '@/lib/session';
import PageTitle from '@/components/PageTitle';
import ProfilForm from '@/components/ProfilForm';

async function Profil() {
  const session = await getSession();
  if (!session) redirect('/login');
  const { data: user } = await db.from('users').select('username, full_name, role_id, created_at').eq('id', session.uid).single();
  if (!user) redirect('/login');

  const since = new Date(user.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-600 text-2xl font-bold text-white">
          {user.full_name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-slate-900">{user.full_name}</p>
          <p className="text-sm text-slate-500">@{user.username} · <span className="capitalize">{user.role_id}</span></p>
          <p className="text-xs text-slate-400">Bergabung {since}</p>
        </div>
      </div>
      <ProfilForm fullName={user.full_name} />
    </div>
  );
}

export default function ProfilPage() {
  return (
    <>
      <PageTitle title="Profil" subtitle="Kelola data diri dan password akunmu." />
      <Suspense fallback={<p className="p-6 text-sm text-slate-500">Memuat...</p>}>
        <Profil />
      </Suspense>
    </>
  );
}
