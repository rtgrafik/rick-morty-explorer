/**
 * i18n Request Handler
 *
 * This file configures how messages are loaded for each request.
 */

import { getRequestConfig } from 'next-intl/server';

import type enMessages from '../../messages/en.json';
import { type Locale, defaultLocale, locales } from './config';

type Messages = typeof enMessages;

// Import messages statically to avoid dynamic import issues
async function loadMessages(locale: Locale): Promise<Messages> {
  if (locale === 'tr') {
    const mod = (await import('../../messages/tr.json')) as { default: Messages };
    return mod.default;
  }
  // Default to English
  const mod = (await import('../../messages/en.json')) as { default: Messages };
  return mod.default;
}

export default getRequestConfig(async ({ requestLocale }) => {
  // Resolve locale with fallback to default
  let locale = await requestLocale;
  if (!locale || !locales.includes(locale as Locale)) {
    locale = defaultLocale;
  }

  const messages: Messages = await loadMessages(locale as Locale);

  return {
    locale: locale as Locale,
    messages,
  };
});
