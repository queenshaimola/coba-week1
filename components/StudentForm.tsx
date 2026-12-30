'use client';

import { useState } from 'react';
import { useApi } from '@/lib/use-api';
import { parseStudents } from '@/lib/parse-students';
import { field } from './AttendanceToolbar';

export default function StudentForm({ classId, className, onAdded }: { classId: string; className: string; onAdded: () => void }) {
  const api = useApi();
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseStudents(text);
    if (parsed.error) return setMsg({ ok: false, text: parsed.error });
    if (!parsed.students.length) return setMsg({ ok: false, text: 'Isi minimal satu siswa.' });
    setBusy(true);
    try {
      const out = await api('/api/siswa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classId, students: parsed.students }),
      });
      setText('');
      setMsg({ ok: true, text: `${out.added} siswa ditambahkan ke ${className}.` });
      onAdded();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="font-semibold text-slate-800">Tambah siswa ke {className}</h3>
      <label className="block text-sm text-slate-600">
        Satu siswa per baris, format <code className="rounded bg-slate-100 px-1">NIS, Nama</code>. Bisa tempel banyak sekaligus dari Excel.
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          placeholder={'12345, Ani Lestari\n12346, Budi Santoso'}
          className={`${field} mt-1 w-full font-mono`}
        />
      </label>
      {msg && <p role="status" className={`rounded-lg p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'}`}>{msg.text}</p>}
      <button disabled={busy} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50">
        {busy ? 'Menyimpan...' : 'Tambah siswa'}
      </button>
    </form>
  );
}
