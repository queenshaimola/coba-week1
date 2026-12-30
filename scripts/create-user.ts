// Pakai: node --env-file=.env.local scripts/create-user.ts <username> "<Nama Lengkap>" <password> <admin|guru|siswa>
// ponytail: password lewat argumen terlihat di riwayat shell; cukup untuk setup awal, ganti prompt bila dipakai banyak orang.
import { createClient } from '@supabase/supabase-js';
import { hashPassword } from '../lib/password.ts';

const [rawUsername, fullName, password, role] = process.argv.slice(2);
const username = rawUsername?.toLowerCase(); // login mencocokkan huruf kecil
if (!username || !fullName || !password || !['admin', 'guru', 'siswa'].includes(role)) {
  console.error('Pakai: node --env-file=.env.local scripts/create-user.ts <username> "<Nama>" <password> <admin|guru|siswa>');
  process.exit(1);
}
if (password.length < 8) {
  console.error('Password minimal 8 karakter');
  process.exit(1);
}

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  db: { schema: 'core' },
  auth: { persistSession: false },
});

const { error } = await db.from('users').insert({ username, full_name: fullName, password_hash: hashPassword(password), role_id: role });
if (error) {
  console.error('Gagal:', error.message);
  process.exit(1);
}
console.log(`User ${username} (${role}) dibuat.`);
