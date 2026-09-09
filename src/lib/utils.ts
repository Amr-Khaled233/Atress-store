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
