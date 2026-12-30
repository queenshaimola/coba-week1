// Cek mandiri: node scripts/check.ts
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from '../lib/password.ts';
import { signToken, verifyToken } from '../lib/token.ts';

const h = hashPassword('rahasia123');
assert.ok(verifyPassword('rahasia123', h));
assert.ok(!verifyPassword('salah', h));
assert.ok(!verifyPassword('x', 'bukan-hash'));
assert.notEqual(h, hashPassword('rahasia123')); // salt acak

const data = { uid: 'u1', role: 'guru', name: 'Budi', exp: Date.now() + 1000 };
const t = signToken(data, 's3cret');
assert.deepEqual(verifyToken(t, 's3cret'), data);
assert.equal(verifyToken(t, 'secret-lain'), null); // secret beda
assert.equal(verifyToken(t + 'x', 's3cret'), null); // dirusak
assert.equal(verifyToken(t, 's3cret', data.exp + 1), null); // kedaluwarsa
const forged = signToken({ ...data, role: 'admin' }, 'tebakan'); // role dipalsukan
assert.equal(verifyToken(forged, 's3cret'), null);

import { parseStudents } from '../lib/parse-students.ts';
assert.deepEqual(parseStudents('123, Ani Lestari\n124;Budi\n125\tCitra Dewi\n\n').students, [
  { nis: '123', fullName: 'Ani Lestari' },
  { nis: '124', fullName: 'Budi' },
  { nis: '125', fullName: 'Citra Dewi' },
]); // koma, titik koma, tab (Excel), baris kosong diabaikan
assert.match(parseStudents('123 Ani tanpa pemisah').error ?? '', /Baris 1/);
assert.equal(parseStudents('').students.length, 0);

console.log('OK');
