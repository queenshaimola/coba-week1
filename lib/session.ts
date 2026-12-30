import { cookies } from 'next/headers';
import { COOKIE, verifyToken, type SessionData } from './token';

export { COOKIE };
export const SESSION_HOURS = 8;

export async function getSession(): Promise<SessionData | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? verifyToken(token, process.env.SESSION_SECRET!) : null;
}

/** Guard untuk route handler: sesi harus ada dan role termasuk `roles`. */
export async function requireRole(...roles: string[]): Promise<{ session: SessionData } | { res: Response }> {
  const session = await getSession();
  if (!session) return { res: Response.json({ error: 'Belum login' }, { status: 401 }) };
  if (!roles.includes(session.role)) return { res: Response.json({ error: 'Tidak punya akses' }, { status: 403 }) };
  return { session };
}
