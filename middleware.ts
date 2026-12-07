import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt } from '@/lib/auth';

const protectedRoutes = ['/admin'];
const publicRoutes = ['/admin/login'];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  const isProtectedRoute = protectedRoutes.some((route) => 
    path.startsWith(route) && path !== '/admin/login'
  );
  const isPublicRoute = publicRoutes.includes(path);

  const cookie = request.cookies.get('admin_session')?.value;
  const session = cookie ? await decrypt(cookie) : null;

  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  if (isPublicRoute && session) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};