import { db } from '@/lib/supabase';
import { requireRole } from '@/lib/session';

const isUuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f-]{36}$/i.test(v);

// GET /api/siswa?kelas=<uuid>
export async function GET(request: Request) {
  const auth = await requireRole('admin', 'guru');
  if ('res' in auth) return auth.res;

  const kelas = new URL(request.url).searchParams.get('kelas');
  if (!isUuid(kelas)) return Response.json({ error: 'kelas (uuid) wajib' }, { status: 400 });

  const { data, error } = await db.from('students').select('id, nis, full_name').eq('class_id', kelas).order('full_name');
  if (error) return Response.json({ error: 'Gagal membaca siswa' }, { status: 500 });
  return Response.json(data);
}

// POST { classId, students: [{ nis, fullName }] } -> semua berhasil atau tidak sama sekali.
export async function POST(request: Request) {
  const auth = await requireRole('admin', 'guru');
  if ('res' in auth) return auth.res;

  const body = await request.json().catch(() => null);
  const list: unknown = body?.students;
  if (!isUuid(body?.classId) || !Array.isArray(list) || list.length === 0 || list.length > 200) {
    return Response.json({ error: 'classId dan students (1-200) wajib' }, { status: 400 });
  }

  const rows: { class_id: string; nis: string; full_name: string }[] = [];
  const seen = new Set<string>();
  for (const [i, s] of list.entries()) {
    const nis = typeof s?.nis === 'string' ? s.nis.trim() : '';
    const fullName = typeof s?.fullName === 'string' ? s.fullName.trim().replace(/\s+/g, ' ') : '';
    if (!/^[A-Za-z0-9.-]{3,20}$/.test(nis)) return Response.json({ error: `Baris ${i + 1}: NIS 3-20 karakter (huruf, angka, titik, strip)` }, { status: 400 });
    if (fullName.length < 2 || fullName.length > 100) return Response.json({ error: `Baris ${i + 1}: nama 2-100 karakter` }, { status: 400 });
    if (seen.has(nis)) return Response.json({ error: `NIS ${nis} muncul dua kali` }, { status: 400 });
    seen.add(nis);
    rows.push({ class_id: body.classId, nis, full_name: fullName });
  }

  const { data: cls } = await db.from('classes').select('id').eq('id', body.classId).maybeSingle();
  if (!cls) return Response.json({ error: 'Kelas tidak ditemukan' }, { status: 404 });

  const { error } = await db.from('students').insert(rows);
  if (error) {
    if (error.code === '23505') return Response.json({ error: 'Ada NIS yang sudah terdaftar. Tidak ada siswa yang ditambahkan.' }, { status: 409 });
    console.error('[siswa] insert gagal:', error.code, error.message);
    return Response.json({ error: 'Gagal menambah siswa' }, { status: 500 });
  }
  await db.from('audit_logs').insert({ user_id: auth.session.uid, action: 'SISWA_TAMBAH', detail: { classId: body.classId, jumlah: rows.length } });
  return Response.json({ added: rows.length }, { status: 201 });
}
