import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, verifyToken } from '@/lib/token';

// Cek awal saja (cepat, tanpa DB): tanpa sesi valid -> /login. Pemeriksaan sebenarnya tetap
// di layout (app) dan di tiap API route.
export function proxy(request: NextRequest) {
  const token = request.cookies.get(COOKIE)?.value;
  const loggedIn = !!token && !!verifyToken(token, process.env.SESSION_SECRET!);
  const { pathname } = request.nextUrl;
  const isAuthPage = pathname === '/login' || pathname === '/daftar';

  if (!loggedIn && !isAuthPage) return NextResponse.redirect(new URL('/login', request.url));
  if (loggedIn && isAuthPage) return NextResponse.redirect(new URL('/dashboard', request.url));
  return NextResponse.next();
}

export const config = { matcher: ['/dashboard/:path*', '/absen/:path*', '/kelas/:path*', '/profil/:path*', '/login', '/daftar'] };
