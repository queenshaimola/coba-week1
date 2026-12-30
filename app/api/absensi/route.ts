import { db } from '@/lib/supabase';
import { requireRole } from '@/lib/session';

const STATUSES = ['HADIR', 'IZIN', 'SAKIT', 'ALPA'];
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isUuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f-]{36}$/i.test(v);

// GET /api/absensi?kelas=<uuid>&tanggal=YYYY-MM-DD -> siswa kelas itu + status hari itu (null = belum diabsen)
export async function GET(request: Request) {
  const auth = await requireRole('admin', 'guru');
  if ('res' in auth) return auth.res;

  const p = new URL(request.url).searchParams;
  const kelas = p.get('kelas');
  const tanggal = p.get('tanggal');
  if (!isUuid(kelas) || !isDate(tanggal)) return Response.json({ error: 'kelas (uuid) dan tanggal (YYYY-MM-DD) wajib' }, { status: 400 });

  const { data: students, error } = await db.from('students').select('id, nis, full_name').eq('class_id', kelas).order('full_name');
  if (error) return Response.json({ error: 'Gagal membaca siswa' }, { status: 500 });
  if (!students.length) return Response.json([]);

  const { data: rows, error: err2 } = await db
    .from('attendances')
    .select('student_id, status, note')
    .eq('date', tanggal)
    .in('student_id', students.map((s) => s.id));
  if (err2) return Response.json({ error: 'Gagal membaca absensi' }, { status: 500 });

  const byStudent = new Map(rows.map((r) => [r.student_id, r]));
  return Response.json(
    students.map((s) => ({ ...s, status: byStudent.get(s.id)?.status ?? null, note: byStudent.get(s.id)?.note ?? null }))
  );
}

// POST { tanggal, records: [{ studentId, status, note? }] } -> simpan (timpa bila sudah ada)
export async function POST(request: Request) {
  const auth = await requireRole('admin', 'guru');
  if ('res' in auth) return auth.res;

  const body = await request.json().catch(() => null);
  const records: unknown = body?.records;
  if (!isDate(body?.tanggal) || !Array.isArray(records) || records.length === 0 || records.length > 500) {
    return Response.json({ error: 'tanggal dan records (1-500) wajib' }, { status: 400 });
  }
  const rows = [];
  for (const r of records) {
    if (!isUuid(r?.studentId) || !STATUSES.includes(r?.status)) {
      return Response.json({ error: `Data tidak valid (status harus ${STATUSES.join('/')})` }, { status: 400 });
    }
    rows.push({
      student_id: r.studentId,
      date: body.tanggal,
      status: r.status,
      note: typeof r.note === 'string' && r.note.trim() ? r.note.trim().slice(0, 200) : null,
      recorded_by: auth.session.uid,
    });
  }

  const { error } = await db.from('attendances').upsert(rows, { onConflict: 'student_id,date' });
  if (error) return Response.json({ error: 'Gagal menyimpan absensi' }, { status: 500 });
  await db.from('audit_logs').insert({ user_id: auth.session.uid, action: 'ABSENSI_SIMPAN', detail: { tanggal: body.tanggal, jumlah: rows.length } });
  return Response.json({ saved: rows.length });
}
