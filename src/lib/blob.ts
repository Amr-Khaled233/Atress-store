import 'server-only';

import { del } from '@vercel/blob';

export const blobConfigured = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/**
 * Image bytes never pass through the server actions — the admin browser uploads
 * them straight to Vercel Blob via `/api/blob/upload`, and the forms submit the
 * resulting URLs. These helpers only clean up blobs that are no longer
 * referenced.
 */

/** True for URLs that live in this project's Blob store. */
export function isBlobUrl(url: string) {
  return url.includes('.public.blob.vercel-storage.com');
}

/** Best-effort delete — a missing blob must never break an admin action. */
export async function deleteImage(url: string) {
  if (!blobConfigured || !isBlobUrl(url)) return;
  try {
    await del(url);
  } catch (error) {
    console.error('[blob] delete failed:', error instanceof Error ? error.message : error);
  }
}

export async function deleteImages(urls: string[]) {
  await Promise.all(urls.filter(Boolean).map(deleteImage));
}

/** Reads the image URLs a form posted, keeping only sane, absolute URLs. */
export function readImageUrls(form: FormData, field: string, max = 10) {
  return form
    .getAll(field)
    .filter((value): value is string => typeof value === 'string')
    .map((value) => value.trim())
    .filter((value) => value.startsWith('https://') || value.startsWith('http://'))
    .slice(0, max);
}

/** Single-image variant — returns null when the field was cleared. */
export function readImageUrl(form: FormData, field: string) {
  return readImageUrls(form, field, 1)[0] ?? null;
}
