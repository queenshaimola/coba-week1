import Icon from './Icon';

export const field = 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20';

type Props = {
  query: string;
  onQuery: (v: string) => void;
  onAllPresent: () => void;
  onRestPresent: () => void;
  restDisabled: boolean;
};

export default function AttendanceToolbar({ query, onQuery, onAllPresent, onRestPresent, restDisabled }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-48 flex-1">
        <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input aria-label="Cari siswa" placeholder="Cari nama atau NIS..." value={query} onChange={(e) => onQuery(e.target.value)} className={`${field} w-full pl-9`} />
      </div>
      <button onClick={onAllPresent} className="rounded-lg border border-emerald-600 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50">
        Semua hadir
      </button>
      <button onClick={onRestPresent} disabled={restDisabled} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40">
        Sisanya hadir
      </button>
    </div>
  );
}
