'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const input =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20';
const card = 'rounded-xl border border-slate-200 bg-white p-6 shadow-sm';

type Msg = { ok: boolean; text: string } | null;

async function patch(body: object): Promise<Msg> {
  const res = await fetch('/api/profil', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  return res.ok ? { ok: true, text: 'Tersimpan.' } : { ok: false, text: data.error ?? 'Gagal menyimpan' };
}

function Notice({ msg }: { msg: Msg }) {
  if (!msg) return null;
  return <p role="status" className={`rounded-lg p-3 text-sm ${msg.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>;
}

export default function ProfilForm({ fullName }: { fullName: string }) {
  const router = useRouter();
  const [nameMsg, setNameMsg] = useState<Msg>(null);
  const [pwMsg, setPwMsg] = useState<Msg>(null);

  async function saveName(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const msg = await patch({ fullName: new FormData(e.currentTarget).get('fullName') });
    setNameMsg(msg);
    // Nama ada di token sesi (sidebar). Login ulang diperlukan agar sidebar ikut berubah.
    if (msg?.ok) setNameMsg({ ok: true, text: 'Tersimpan. Nama di sidebar berubah setelah login ulang.' });
    router.refresh();
  }

  async function savePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (f.get('newPassword') !== f.get('confirm')) return setPwMsg({ ok: false, text: 'Konfirmasi password tidak sama' });
    const msg = await patch({ currentPassword: f.get('currentPassword'), newPassword: f.get('newPassword') });
    setPwMsg(msg);
    if (msg?.ok) form.reset();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={saveName} className={`${card} space-y-4`}>
        <h2 className="font-semibold text-slate-900">Data diri</h2>
        <label className="block text-sm font-medium text-slate-700">
          Nama lengkap
          <input name="fullName" defaultValue={fullName} required minLength={3} maxLength={100} className={input} />
        </label>
        <Notice msg={nameMsg} />
        <button className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">Simpan</button>
      </form>

      <form onSubmit={savePassword} className={`${card} space-y-4`}>
        <h2 className="font-semibold text-slate-900">Ganti password</h2>
        <label className="block text-sm font-medium text-slate-700">
          Password lama
          <input name="currentPassword" type="password" required autoComplete="current-password" className={input} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Password baru
          <input name="newPassword" type="password" required minLength={8} autoComplete="new-password" className={input} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Ulangi password baru
          <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={input} />
        </label>
        <Notice msg={pwMsg} />
        <button className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">Ganti password</button>
      </form>
    </div>
  );
}
