export type Row = { id: string; nis: string; full_name: string; status: string | null; note: string | null };

export const STATUSES = ['HADIR', 'IZIN', 'SAKIT', 'ALPA'] as const;

const ACTIVE: Record<string, string> = {
  HADIR: 'border-emerald-600 bg-emerald-600 text-white',
  IZIN: 'border-amber-500 bg-amber-500 text-white',
  SAKIT: 'border-sky-600 bg-sky-600 text-white',
  ALPA: 'border-rose-600 bg-rose-600 text-white',
};

export default function StudentRow({ row, onMark }: { row: Row; onMark: (id: string, status: string) => void }) {
  return (
    <li className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="min-w-0 text-sm">
        <span className="mr-2 text-slate-400">{row.nis}</span>
        <span className="font-medium text-slate-800">{row.full_name}</span>
      </span>
      <span className="flex gap-1.5">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => onMark(row.id, s)}
            aria-pressed={row.status === s}
            className={`flex-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors sm:flex-none ${row.status === s ? ACTIVE[s] : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'}`}
          >
            {s}
          </button>
        ))}
      </span>
    </li>
  );
}
