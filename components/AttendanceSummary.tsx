const ITEMS = [
  ['Hadir', 'HADIR', 'text-emerald-600'],
  ['Izin', 'IZIN', 'text-amber-600'],
  ['Sakit', 'SAKIT', 'text-sky-600'],
  ['Alpa', 'ALPA', 'text-rose-600'],
  ['Belum', 'BELUM', 'text-slate-500'],
] as const;

export default function AttendanceSummary({ counts }: { counts: Record<string, number> }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {ITEMS.map(([label, key, color]) => (
        <div key={key} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <p className="text-xs text-slate-500">{label}</p>
          <p className={`text-2xl font-bold ${color}`}>{counts[key]}</p>
        </div>
      ))}
    </div>
  );
}
