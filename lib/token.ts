import { createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'absensi_session';

export type SessionData = { uid: string; role: string; name: string; exp: number };

const b64 = (s: string) => Buffer.from(s).toString('base64url');
const sig = (body: string, secret: string) => createHmac('sha256', secret).update(body).digest('base64url');

// Token = base64url(JSON).HMAC-SHA256. Cukup untuk sesi cookie; tidak bisa dicabut sebelum exp.
// ponytail: upgrade ke tabel sesi di DB bila perlu logout paksa / cabut sesi.
export function signToken(data: SessionData, secret: string): string {
  const body = b64(JSON.stringify(data));
  return `${body}.${sig(body, secret)}`;
}

export function verifyToken(token: string, secret: string, now = Date.now()): SessionData | null {
  const [body, mac] = token.split('.');
  if (!body || !mac) return null;
  const expected = Buffer.from(sig(body, secret));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString()) as SessionData;
    return data.exp > now ? data : null;
  } catch {
    return null;
  }
}
