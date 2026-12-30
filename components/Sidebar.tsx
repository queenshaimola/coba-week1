'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import Icon, { type IconName } from './Icon';
import { readCollapsed, serverCollapsed, setCollapsed, subscribe } from '@/lib/sidebar-state';

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: '/dashboard', label: 'Dashboard', icon: 'home' },
  { href: '/absen', label: 'Absensi', icon: 'check' },
  { href: '/kelas', label: 'Kelas & Siswa', icon: 'users' },
  { href: '/profil', label: 'Profil', icon: 'user' },
];

export default function Sidebar({ name, role }: { name: string; role: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false); // drawer di layar kecil
  const collapsed = useSyncExternalStore(subscribe, readCollapsed, serverCollapsed);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    router.replace('/login');
  }

  // Label hanya disembunyikan di layar lebar saat dilipat; di drawer mobile label selalu tampil.
  const label = collapsed ? 'md:hidden' : '';
  const item = `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed ? 'md:justify-center md:px-0' : ''}`;

  return (
    <>
      {/* Bar atas khusus layar kecil */}
      <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <button onClick={() => setOpen(true)} aria-label="Buka menu" className="rounded-md p-1 text-slate-600 hover:bg-slate-100">
          <Icon name="menu" />
        </button>
        <span className="font-semibold text-slate-800">Absensi Sekolah</span>
      </div>

      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 z-20 bg-slate-900/30 md:hidden" aria-hidden />}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white transition-all duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${collapsed ? 'md:w-[4.5rem]' : 'md:w-64'} ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className={`flex h-[4.25rem] items-center gap-2 border-b border-slate-200 px-4 ${collapsed ? 'md:justify-center md:px-0' : ''}`}>
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-sm font-bold text-white ${collapsed ? 'md:hidden' : ''}`}>AS</span>
          <span className={`font-bold text-slate-800 ${label}`}>Absensi Sekolah</span>
          {/* Layar kecil: tutup menu */}
          <button onClick={() => setOpen(false)} aria-label="Tutup menu" className="ml-auto rounded-md p-1.5 text-slate-500 hover:bg-slate-100 md:hidden">
            <Icon name="close" />
          </button>
          {/* Layar lebar: lipat / perluas (« saat terbuka, » saat terlipat) */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Perluas sidebar' : 'Lipat sidebar'}
            aria-expanded={!collapsed}
            title={collapsed ? 'Perluas sidebar' : 'Lipat sidebar'}
            className={`hidden rounded-md p-1.5 text-slate-500 hover:bg-slate-100 md:block ${collapsed ? '' : 'ml-auto'}`}
          >
            <Icon name="chevrons" className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                title={collapsed ? n.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`${item} ${active ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <Icon name={n.icon} />
                <span className={label}>{n.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-slate-200 p-3">
          <div className={`mb-2 px-3 ${label}`}>
            <p className="truncate text-sm font-semibold text-slate-800">{name}</p>
            <p className="text-xs capitalize text-slate-500">{role}</p>
          </div>
          <button onClick={logout} title={collapsed ? 'Keluar' : undefined} className={`${item} w-full text-slate-600 hover:bg-rose-50 hover:text-rose-700`}>
            <Icon name="out" />
            <span className={label}>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
