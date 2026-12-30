import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { db } from '@/lib/supabase';
import { getSession } from '@/lib/session';
import PageTitle from '@/components/PageTitle';

const wib = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(d); // YYYY-MM-DD

async function Dashboard() {
  await connection(); // tanggal & jumlah selalu dihitung per request, bukan saat build
  const session = await getSession();
  if (!session) redirect('/login');

  const now = new Date();
  const today = wib(now);
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: 'numeric', hour12: false }).format(now));
  const greeting = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';
  const longDate = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);

  const head = { count: 'exact', head: true } as const;
  const perStatus = (s: string) => db.from('attendances').select('*', head).eq('date', today).eq('status', s);
  const [students, classes, hadir, izin, sakit, alpa] = (
    await Promise.all([
      db.from('students').select('*', head),
      db.from('classes').select('*', head),
      perStatus('HADIR'),
      perStatus('IZIN'),
      perStatus('SAKIT'),
      perStatus('ALPA'),
    ])
  ).map((r) => r.count ?? 0);
  const recorded = hadir + izin + sakit + alpa;

  const stats = [
    { label: 'Siswa', value: students, color: 'text-slate-900' },
    { label: 'Kelas', value: classes, color: 'text-slate-900' },
    { label: 'Hadir hari ini', value: hadir, color: 'text-green-600' },
    { label: 'Izin / Sakit', value: izin + sakit, color: 'text-amber-600' },
    { label: 'Alpa', value: alpa, color: 'text-red-600' },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <section className="rounded-2xl bg-gradient-to-r from-teal-600 to-teal-500 p-6 text-white shadow-sm">
        <p className="text-sm text-teal-100">{longDate}</p>
        <h2 className="mt-1 text-2xl font-bold">{greeting}, {session.name}!</h2>
        <p className="mt-1 text-sm text-teal-100">
          {recorded > 0 ? `${recorded} siswa sudah diabsen hari ini.` : 'Belum ada absensi yang tercatat hari ini.'}
        </p>
        <Link href="/absen" className="mt-4 inline-block rounded-lg bg-white px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50">
          Isi absensi sekarang
        </Link>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{s.label}</p>
            <p className={`mt-1 text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <>
      <PageTitle title="Dashboard" subtitle="Ringkasan absensi hari ini." />
      <Suspense fallback={<p className="p-6 text-sm text-slate-500">Memuat...</p>}>
        <Dashboard />
      </Suspense>
    </>
  );
}
