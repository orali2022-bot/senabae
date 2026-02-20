import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale } from './src/i18n';

export function middleware(request: NextRequest) {
  // Check if the locale is in the pathname
  const pathname = request.nextUrl.pathname;
  const locale = locales.find((l) => pathname.startsWith(`/${l}`));

  // If locale found, continue
  if (locale) {
    return NextResponse.next();
  }

  // If root or no locale, redirect to default locale
  if (pathname === '/') {
    return NextResponse.redirect(
      new URL(`/${defaultLocale}`, request.url)
    );
  }

  // Redirect to default locale if no valid locale in path
  return NextResponse.redirect(
    new URL(`/${defaultLocale}${pathname}`, request.url)
  );
}

export const config = {
  matcher: [
    // Match all pathnames except for
    // - _next/static (static files)
    // - _next/image (image optimization files)
    // - favicon.ico (favicon file)
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
