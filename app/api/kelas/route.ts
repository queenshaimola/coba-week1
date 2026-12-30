import { db } from '@/lib/supabase';
import { requireRole } from '@/lib/session';

// GET: daftar kelas + jumlah siswa.
export async function GET() {
  const auth = await requireRole('admin', 'guru');
  if ('res' in auth) return auth.res;

  const { data, error } = await db.from('classes').select('id, name, students(count)').order('name');
  if (error) return Response.json({ error: 'Gagal membaca kelas' }, { status: 500 });
  return Response.json(data.map((c) => ({ id: c.id, name: c.name, studentCount: c.students?.[0]?.count ?? 0 })));
}

// POST { name } -> kelas baru. Nama unik (tanpa membedakan huruf besar/kecil).
export async function POST(request: Request) {
  const auth = await requireRole('admin', 'guru');
  if ('res' in auth) return auth.res;

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
  if (name.length < 2 || name.length > 50) return Response.json({ error: 'Nama kelas 2-50 karakter' }, { status: 400 });

  const { data: dup } = await db.from('classes').select('id').ilike('name', name.replace(/[\\%_]/g, '\\$&')).limit(1);
  if (dup?.length) return Response.json({ error: `Kelas "${name}" sudah ada` }, { status: 409 });

  const { data, error } = await db.from('classes').insert({ name }).select('id, name').single();
  if (error) {
    if (error.code === '23505') return Response.json({ error: `Kelas "${name}" sudah ada` }, { status: 409 });
    console.error('[kelas] insert gagal:', error.code, error.message);
    return Response.json({ error: 'Gagal menambah kelas' }, { status: 500 });
  }
  await db.from('audit_logs').insert({ user_id: auth.session.uid, action: 'KELAS_TAMBAH', detail: { name } });
  return Response.json(data, { status: 201 });
}
