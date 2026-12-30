'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

// Semua fetch lewat sini: 401 -> ke halaman login; error lain dilempar dengan pesan dari server.
export function useApi() {
  const router = useRouter();
  return useCallback(
    async (url: string, init?: RequestInit) => {
      const res = await fetch(url, init);
      if (res.status === 401) {
        router.replace('/login');
        throw new Error('Belum login');
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'Terjadi kesalahan');
      return data;
    },
    [router]
  );
}
