'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import PageTitle from '@/components/PageTitle';
import StudentRow, { type Row } from '@/components/StudentRow';
import AttendanceSummary from '@/components/AttendanceSummary';
import AttendanceToolbar, { field } from '@/components/AttendanceToolbar';
import { useApi } from '@/lib/use-api';

type Kelas = { id: string; name: string; studentCount: number };
type Msg = { ok: boolean; text: string } | null;

// Tanggal lokal (bukan UTC) supaya tidak mundur sehari di pagi hari WIB.
const today = () => new Date().toLocaleDateString('en-CA');

export default function AbsenPage() {
  const api = useApi();
  const [classes, setClasses] = useState<Kelas[]>([]);
  const [kelas, setKelas] = useState('');
  // Kosong saat prerender; diisi setelah fetch (Cache Components melarang new Date() saat render).
  const [tanggal, setTanggal] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [query, setQuery] = useState('');
  const [msg, setMsg] = useState<Msg>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    api('/api/kelas')
      .then(setClasses)
      .catch((e) => setMsg({ ok: false, text: e.message }))
      .finally(() => setTanggal(today())); // di callback, bukan langsung di effect (aturan lint React)
  }, [api]);

  useEffect(() => {
    if (!kelas || !tanggal) return;
    api(`/api/absensi?kelas=${kelas}&tanggal=${tanggal}`)
      .then((data: Row[]) => {
        setRows(data);
        setDirty(false);
        setMsg(data.length ? null : { ok: false, text: 'Belum ada siswa di kelas ini.' });
      })
      .catch((e) => setMsg({ ok: false, text: e.message }));
  }, [api, kelas, tanggal]);

  // Peringatan bila menutup tab dengan perubahan belum tersimpan.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const mark = (ids: Set<string>, status: string) => {
    setRows((rs) => rs.map((r) => (ids.has(r.id) ? { ...r, status } : r)));
    setDirty(true);
    setMsg(null);
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { HADIR: 0, IZIN: 0, SAKIT: 0, ALPA: 0, BELUM: 0 };
    for (const r of rows) c[r.status ?? 'BELUM']++;
    return c;
  }, [rows]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((r) => r.full_name.toLowerCase().includes(q) || r.nis.toLowerCase().includes(q)) : rows;
  }, [rows, query]);

  async function save() {
    const records = rows.filter((r) => r.status).map((r) => ({ studentId: r.id, status: r.status, note: r.note }));
    if (!records.length) return setMsg({ ok: false, text: 'Pilih status minimal satu siswa.' });
    setSaving(true);
    try {
      const out = await api('/api/absensi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tanggal, records }),
      });
      setDirty(false);
      setMsg({ ok: true, text: `Tersimpan: ${out.saved} siswa.` });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
    setSaving(false);
  }

  return (
    <>
      <PageTitle title="Absensi Harian" subtitle="Pilih kelas dan tanggal, lalu tandai status tiap siswa." />
      <main className="mx-auto w-full max-w-4xl space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap gap-3">
          <select aria-label="Kelas" value={kelas} onChange={(e) => setKelas(e.target.value)} className={`${field} min-w-44 flex-1 sm:flex-none`}>
            <option value="">Pilih kelas...</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.studentCount})</option>
            ))}
          </select>
          {classes.length === 0 && (
            <Link href="/kelas" className="self-center text-sm font-medium text-teal-700 underline">Belum ada kelas, tambah dulu</Link>
          )}
          <input aria-label="Tanggal" type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} className={field} />
        </div>

        {rows.length > 0 && (
          <>
            <AttendanceSummary counts={counts} />
            <AttendanceToolbar
              query={query}
              onQuery={setQuery}
              onAllPresent={() => mark(new Set(rows.map((r) => r.id)), 'HADIR')}
              onRestPresent={() => mark(new Set(rows.filter((r) => !r.status).map((r) => r.id)), 'HADIR')}
              restDisabled={counts.BELUM === 0}
            />

            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
              {shown.map((r) => (
                <StudentRow key={r.id} row={r} onMark={(id, s) => mark(new Set([id]), s)} />
              ))}
              {shown.length === 0 && <li className="px-4 py-6 text-center text-sm text-slate-500">Tidak ada siswa yang cocok.</li>}
            </ul>

            <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
              <span className="text-xs text-slate-500">{dirty ? 'Ada perubahan belum disimpan' : `${rows.length - counts.BELUM}/${rows.length} sudah diabsen`}</span>
              <button onClick={save} disabled={saving || !dirty} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50">
                {saving ? 'Menyimpan...' : 'Simpan absensi'}
              </button>
            </div>
          </>
        )}
        {msg && (
          <p role="status" className={`rounded-lg p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'}`}>{msg.text}</p>
        )}
      </main>
    </>
  );
}
