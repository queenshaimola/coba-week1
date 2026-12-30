'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const input =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20';

export default function AuthForm({ mode }: { mode: 'login' | 'daftar' }) {
  const router = useRouter();
  const isLogin = mode === 'login';
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const form = new FormData(e.currentTarget);
    if (!isLogin && form.get('password') !== form.get('confirm')) return setError('Konfirmasi password tidak sama');

    setLoading(true);
    const res = await fetch(isLogin ? '/api/login' : '/api/daftar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: form.get('fullName'),
        username: form.get('username'),
        password: form.get('password'),
      }),
    });
    setLoading(false);
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? 'Terjadi kesalahan');
    if (isLogin) router.push('/dashboard');
    else setDone(true);
  }

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">{isLogin ? 'Masuk' : 'Daftar Akun'}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {isLogin ? 'Silakan masuk untuk mengisi absensi.' : 'Akun baru perlu diaktifkan admin sebelum bisa dipakai.'}
        </p>

        {done ? (
          <div role="status" className="mt-6 rounded-lg bg-green-50 p-4 text-sm text-green-800">
            Pendaftaran berhasil. Hubungi admin untuk mengaktifkan akunmu, lalu{' '}
            <Link href="/login" className="font-semibold underline">masuk</Link>.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {!isLogin && (
              <label className="block text-sm font-medium text-slate-700">
                Nama lengkap
                <input name="fullName" required minLength={3} maxLength={100} autoComplete="name" className={input} />
              </label>
            )}
            <label className="block text-sm font-medium text-slate-700">
              Username
              <input name="username" required autoComplete="username" className={input} />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Password
              <input name="password" type="password" required minLength={isLogin ? undefined : 8} autoComplete={isLogin ? 'current-password' : 'new-password'} className={input} />
            </label>
            {!isLogin && (
              <label className="block text-sm font-medium text-slate-700">
                Ulangi password
                <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={input} />
              </label>
            )}
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button disabled={loading} className="w-full rounded-lg bg-teal-600 py-2.5 font-semibold text-white hover:bg-teal-700 disabled:opacity-50">
              {loading ? 'Memproses...' : isLogin ? 'Masuk' : 'Daftar'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          {isLogin ? 'Belum punya akun? ' : 'Sudah punya akun? '}
          <Link href={isLogin ? '/daftar' : '/login'} className="font-semibold text-teal-600 hover:underline">
            {isLogin ? 'Daftar' : 'Masuk'}
          </Link>
        </p>
      </div>
    </main>
  );
}
