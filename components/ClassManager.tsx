'use client';

import { useCallback, useEffect, useState } from 'react';
import { useApi } from '@/lib/use-api';
import { field } from './AttendanceToolbar';
import StudentForm from './StudentForm';

type Kelas = { id: string; name: string; studentCount: number };
type Msg = { ok: boolean; text: string } | null;

export default function ClassManager() {
  const api = useApi();
  const [classes, setClasses] = useState<Kelas[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState('');

  const load = useCallback(
    () =>
      api('/api/kelas')
        .then(setClasses)
        .catch((e) => setMsg({ ok: false, text: e.message }))
        .finally(() => setLoaded(true)),
    [api]
  );
  useEffect(() => void load(), [load]);

  async function addClass(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const created = await api('/api/kelas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      setName('');
      setSelected(created.id);
      setMsg({ ok: true, text: `Kelas ${created.name} dibuat. Tambahkan siswanya di bawah.` });
      await load();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    }
    setBusy(false);
  }

  const current = classes.find((c) => c.id === selected);

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6">
      <form onSubmit={addClass} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-semibold text-slate-800">Tambah kelas baru</h2>
        <div className="flex flex-wrap gap-2">
          <input
            aria-label="Nama kelas"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            maxLength={50}
            placeholder="Contoh: X RPL 1"
            className={`${field} min-w-48 flex-1`}
          />
          <button disabled={busy} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50">
            {busy ? 'Menyimpan...' : 'Tambah kelas'}
          </button>
        </div>
        {msg && <p role="status" className={`rounded-lg p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'}`}>{msg.text}</p>}
      </form>

      <section className="space-y-3">
        <h2 className="font-semibold text-slate-800">Daftar kelas</h2>
        {loaded && classes.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">Belum ada kelas. Tambahkan kelas pertamamu di atas.</p>}
        <ul className="grid gap-2 sm:grid-cols-2">
          {classes.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => setSelected(c.id)}
                aria-pressed={selected === c.id}
                className={`flex w-full items-center justify-between rounded-xl border p-4 text-left shadow-sm transition-colors ${selected === c.id ? 'border-teal-600 bg-teal-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
              >
                <span className="font-medium text-slate-800">{c.name}</span>
                <span className="text-sm text-slate-500">{c.studentCount} siswa</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {current && <StudentForm key={current.id} classId={current.id} className={current.name} onAdded={load} />}
    </div>
  );
}
