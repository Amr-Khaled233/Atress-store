import slugify from 'slugify';

/** Tiny className joiner (keeps JSX readable without a dependency). */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function formatPrice(value: number | string, currency = 'EGP') {
  const amount = typeof value === 'string' ? Number(value) : value;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
  return `${formatted} ${currency}`;
}

export function makeSlug(input: string) {
  const base = slugify(input, { lower: true, strict: true, locale: 'en' });
  // Arabic (or otherwise non-latin) names slugify to an empty string.
  return base || `item-${Date.now().toString(36)}`;
}

/** Digits-only phone number, safe to drop into a wa.me link. */
/**
 * Turns a number as people actually write it into the international form
 * `wa.me` needs.
 *
 * WhatsApp only opens a chat when the link carries a full international number
 * with no plus sign. A local number like `01012345678` opens the app on an
 * empty screen instead, which is the usual reason a "WhatsApp button" appears
 * to do nothing.
 *
 *   +20 101 234 5678  ->  201012345678
 *   0020 1012345678   ->  201012345678
 *   01012345678       ->  201012345678   (leading 0 swapped for the country code)
 *   1012345678        ->  201012345678   (bare local number)
 */
export function toInternationalNumber(input: string, countryCode = '20') {
  const cc = countryCode.replace(/\D/g, '') || '20';
  let digits = input.replace(/\D/g, '');
  if (digits === '') return '';

  // International prefix written the long way.
  if (digits.startsWith('00')) digits = digits.slice(2);

  if (digits.startsWith(cc)) return digits;

  // National format: a trunk "0" stands in for the country code.
  if (digits.startsWith('0')) return cc + digits.slice(1);

  // Anything short enough to be a local number gets the country code too.
  // Longer values are assumed to already carry a different country's code.
  return digits.length <= 10 ? cc + digits : digits;
}

/** A number is dialable when it has a country code and a subscriber number. */
export function isValidWhatsapp(digits: string) {
  return /^[1-9]\d{7,14}$/.test(digits);
}

export function normalizeWhatsapp(number: string) {
  return number.replace(/\D/g, '');
}

export function whatsappLink(number: string, message: string) {
  return `https://wa.me/${normalizeWhatsapp(number)}?text=${encodeURIComponent(message)}`;
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

/** Turns a textarea / comma separated field into a clean string array. */
export function parseList(input: FormDataEntryValue | null | undefined): string[] {
  if (typeof input !== 'string') return [];
  return input
    .split(/[,\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#E9EBED"/><stop offset="55%" stop-color="#DCDFE2"/>
        <stop offset="100%" stop-color="#F4F5F6"/></linearGradient></defs>
      <rect width="800" height="1000" fill="url(#g)"/>
      <text x="400" y="500" text-anchor="middle" font-family="Arial,Helvetica,sans-serif"
        font-size="54" letter-spacing="14" fill="#8E959B">ATREES</text>
    </svg>`,
  );

/** Product image with a graceful fallback when none was uploaded. */
export function productImage(images: string[] | null | undefined, index = 0) {
  return images?.[index] ?? PLACEHOLDER_IMAGE;
}
