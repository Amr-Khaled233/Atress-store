import type { Locale } from './dictionaries';

/**
 * Picks the Arabic version of a catalogue field when the visitor is browsing in
 * Arabic and the shop has provided one; otherwise falls back to the default.
 */
export function localized(
  value: string | null | undefined,
  arabic: string | null | undefined,
  locale: Locale,
) {
  if (locale === 'ar' && arabic && arabic.trim() !== '') return arabic;
  return value ?? '';
}

/**
 * Arabic pluralisation is richer than English, so counts are phrased in a form
 * that works for every number ("3 قطعة" reads naturally in shop copy).
 */
export function plural(count: number, singular: string, pluralForm: string, locale: Locale) {
  if (locale === 'ar') return `${count} ${singular}`;
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/** Localised digits — Arabic pages read better with Arabic-Indic numerals off. */
export function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US').format(value);
}
