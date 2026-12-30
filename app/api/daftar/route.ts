import { db } from '@/lib/supabase';
import { hashPassword } from '@/lib/password';

// Pendaftaran publik: role dikunci 'guru' dan akun nonaktif sampai admin mengaktifkan.
// Jangan pernah menerima role dari body (siapa pun bisa mengaku admin).
// ponytail: tanpa rate limit / captcha; tambah sebelum dibuka ke publik luas.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
  const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (fullName.length < 3 || fullName.length > 100) return Response.json({ error: 'Nama lengkap 3-100 karakter' }, { status: 400 });
  if (!/^[a-z0-9._]{3,30}$/.test(username)) return Response.json({ error: 'Username 3-30 karakter: huruf kecil, angka, titik, underscore' }, { status: 400 });
  if (password.length < 8 || password.length > 100) return Response.json({ error: 'Password minimal 8 karakter' }, { status: 400 });

  const { error } = await db
    .from('users')
    .insert({ username, full_name: fullName, password_hash: hashPassword(password), role_id: 'guru', is_active: false });
  if (error) {
    if (error.code === '23505') return Response.json({ error: 'Username sudah dipakai' }, { status: 409 });
    console.error('[daftar] insert gagal:', error.code, error.message); // detail hanya di log server
    return Response.json({ error: 'Gagal mendaftar' }, { status: 500 });
  }
  return Response.json({ ok: true }, { status: 201 });
}
