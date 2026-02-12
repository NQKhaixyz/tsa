import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const publicPaths = ['/', '/login', '/register'];
const authPaths = ['/login', '/register'];
const adminPaths = ['/admin'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Get token from cookie or localStorage (cookies only in middleware)
  const token = request.cookies.get('auth-token')?.value;

  // Check if there's auth data in localStorage via cookie bridge
  // Next.js middleware can only access cookies, so we use a cookie-based check
  // The actual auth check is done client-side via Zustand persist
  const authStorage = request.cookies.get('auth-storage')?.value;
  let isAuthenticated = false;
  let userRole = '';

  if (authStorage) {
    try {
      const parsed = JSON.parse(authStorage);
      isAuthenticated = !!parsed?.state?.token;
      userRole = parsed?.state?.user?.role || '';
    } catch {
      // Invalid cookie
    }
  }

  // Also check for token cookie
  if (token) {
    isAuthenticated = true;
  }

  // If on auth pages and already authenticated, redirect to dashboard
  if (isAuthenticated && authPaths.some((p) => pathname === p)) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // If on protected pages and not authenticated, redirect to login
  const isPublic = publicPaths.some((p) => pathname === p);
  const isStaticAsset = pathname.startsWith('/_next') || pathname.startsWith('/api') || pathname.includes('.');

  if (!isAuthenticated && !isPublic && !isStaticAsset) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Admin route protection
  if (pathname.startsWith('/admin') && userRole !== 'ADMIN') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico (favicon file)
     * - public folder assets
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
