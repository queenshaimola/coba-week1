import { db } from '@/lib/supabase';
import { requireRole } from '@/lib/session';
import { hashPassword, verifyPassword } from '@/lib/password';

// GET: data profil milik sendiri.
export async function GET() {
  const auth = await requireRole('admin', 'guru', 'siswa');
  if ('res' in auth) return auth.res;
  const { data, error } = await db.from('users').select('username, full_name, role_id, created_at').eq('id', auth.session.uid).single();
  if (error) return Response.json({ error: 'Gagal membaca profil' }, { status: 500 });
  return Response.json(data);
}

// PATCH { fullName?, currentPassword?, newPassword? }. Ganti password wajib password lama.
export async function PATCH(request: Request) {
  const auth = await requireRole('admin', 'guru', 'siswa');
  if ('res' in auth) return auth.res;
  const body = await request.json().catch(() => null);
  const update: Record<string, string> = {};

  if (body?.fullName !== undefined) {
    const name = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    if (name.length < 3 || name.length > 100) return Response.json({ error: 'Nama lengkap 3-100 karakter' }, { status: 400 });
    update.full_name = name;
  }

  if (body?.newPassword !== undefined) {
    const next = typeof body.newPassword === 'string' ? body.newPassword : '';
    const current = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    if (next.length < 8 || next.length > 100) return Response.json({ error: 'Password baru minimal 8 karakter' }, { status: 400 });
    const { data: u } = await db.from('users').select('password_hash').eq('id', auth.session.uid).single();
    if (!u || !verifyPassword(current, u.password_hash)) return Response.json({ error: 'Password lama salah' }, { status: 403 });
    update.password_hash = hashPassword(next);
  }

  if (!Object.keys(update).length) return Response.json({ error: 'Tidak ada yang diubah' }, { status: 400 });
  const { error } = await db.from('users').update(update).eq('id', auth.session.uid);
  if (error) return Response.json({ error: 'Gagal menyimpan' }, { status: 500 });
  await db.from('audit_logs').insert({ user_id: auth.session.uid, action: update.password_hash ? 'GANTI_PASSWORD' : 'UBAH_PROFIL' });
  return Response.json({ ok: true });
}
