import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token    = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Admin routes - require admin role
    if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
      if (!token) {
        return NextResponse.redirect(new URL('/admin/login', req.url));
      }
      if (token.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized({ token, req }) {
        const pathname = req.nextUrl.pathname;

        // Always allow admin login page
        if (pathname === '/admin/login') return true;

        // Protected paths require login
        const protectedPaths = [
          '/dashboard',
          '/profile',
          '/my-requests',
          '/my-donations',
          '/my-events',
          '/admin',
        ];

        const needsAuth = protectedPaths.some(p =>
          pathname === p || pathname.startsWith(p + '/')
        );

        if (needsAuth) return !!token;
        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/profile/:path*',
    '/my-requests/:path*',
    '/my-donations/:path*',
    '/my-events/:path*',
    '/admin/:path*',
  ],
};