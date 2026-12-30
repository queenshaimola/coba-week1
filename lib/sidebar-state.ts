// Status lipat sidebar disimpan di localStorage. Dipakai lewat useSyncExternalStore
// supaya render server dan client sama (tidak ada hydration mismatch).
const KEY = 'sidebar-collapsed';
const listeners = new Set<() => void>();

export const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => void listeners.delete(cb);
};
export const readCollapsed = () => localStorage.getItem(KEY) === '1';
export const serverCollapsed = () => false;
export const setCollapsed = (v: boolean) => {
  localStorage.setItem(KEY, v ? '1' : '0');
  listeners.forEach((l) => l());
};
