import { cookies } from 'next/headers';
import { db } from '@/lib/supabase';
import { verifyPassword } from '@/lib/password';
import { signToken } from '@/lib/token';
import { COOKIE, SESSION_HOURS } from '@/lib/session';

// ponytail: tanpa pembatasan percobaan login. Tambah rate limit sebelum dipakai publik.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!username || !password) return Response.json({ error: 'Username dan password wajib diisi' }, { status: 400 });

  const { data: user, error } = await db
    .from('users')
    .select('id, full_name, password_hash, role_id, is_active')
    .eq('username', username)
    .maybeSingle();
  if (error) return Response.json({ error: 'Gagal membaca database' }, { status: 500 });

  // Pesan sama untuk user tidak ada / password salah, agar tidak membocorkan akun.
  if (!user || !verifyPassword(password, user.password_hash)) {
    return Response.json({ error: 'Username atau password salah' }, { status: 401 });
  }
  // Password benar tapi belum diaktifkan admin (hasil pendaftaran): beri tahu, bukan "salah".
  if (!user.is_active) {
    return Response.json({ error: 'Akun belum diaktifkan admin' }, { status: 403 });
  }

  const exp = Date.now() + SESSION_HOURS * 3600_000;
  const token = signToken({ uid: user.id, role: user.role_id, name: user.full_name, exp }, process.env.SESSION_SECRET!);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  });
  await db.from('audit_logs').insert({ user_id: user.id, action: 'LOGIN' });
  return Response.json({ name: user.full_name, role: user.role_id });
}
