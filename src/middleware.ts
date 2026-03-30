/**
 * Next.js Middleware for i18n Routing
 *
 * Handles locale detection, prefixing, and cookie persistence.
 */

import createMiddleware from 'next-intl/middleware';

import { defaultLocale, locales } from './i18n/config';

export default createMiddleware({
  // Supported locales
  locales,
  // Default locale when no locale is detected
  defaultLocale,
  // Locale prefixing strategy - 'always' means all routes have locale prefix
  localePrefix: 'always',
  // Store locale preference in a cookie
  localeCookie: {
    name: 'NEXT_LOCALE',
    maxAge: 365 * 24 * 60 * 60, // 1 year
  },
  // Locale detection strategy
  localeDetection: true,
});

export const config = {
  // eslint-disable-next-line unicorn/prefer-string-raw
  matcher: ['/((?!api|_next|_vercel|favicon.ico|.*\\.).*)'],
};
