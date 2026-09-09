import 'server-only';

import { cookies } from 'next/headers';

import {
  DEFAULT_LOCALE,
  getDictionary,
  isLocale,
  LOCALE_COOKIE,
  LOCALE_META,
  type Locale,
} from './dictionaries';

/** Reads the visitor's language from the cookie set by the language switch. */
export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** Locale + its dictionary + text direction, for server components. */
export async function getI18n() {
  const locale = await getLocale();
  return {
    locale,
    dict: getDictionary(locale),
    dir: LOCALE_META[locale].dir,
  };
}
