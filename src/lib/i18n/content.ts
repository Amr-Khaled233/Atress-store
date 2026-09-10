import type { Locale } from './dictionaries';

/**
 * Picks the catalogue field in the visitor's language.
 *
 * The fallback runs both ways on purpose. A shop often fills only one language
 * for a given product, and showing the other language beats showing an empty
 * description or a blank name.
 */
export function localized(
  value: string | null | undefined,
  arabic: string | null | undefined,
  locale: Locale,
) {
  const english = value?.trim() ?? '';
  const arabicText = arabic?.trim() ?? '';

  if (locale === 'ar') return arabicText || english;
  return english || arabicText;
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
