// Format tempel: satu siswa per baris, "NIS, Nama" (pemisah koma, titik koma, atau tab dari Excel).
export function parseStudents(text: string): { students: { nis: string; fullName: string }[]; error?: string } {
  const students: { nis: string; fullName: string }[] = [];
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  for (const [i, line] of lines.entries()) {
    const m = line.match(/^([^,;\t]+)[,;\t]\s*(.+)$/);
    if (!m) return { students, error: `Baris ${i + 1} salah format. Pakai: NIS, Nama` };
    students.push({ nis: m[1].trim(), fullName: m[2].trim() });
  }
  return { students };
}
