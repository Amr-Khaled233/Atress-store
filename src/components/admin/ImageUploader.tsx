'use client';

import { upload } from '@vercel/blob/client';
import Image from 'next/image';
import { useRef, useState } from 'react';

import { useI18n } from '@/components/LocaleProvider';
import { cn } from '@/lib/utils';

type Props = {
  /** Hidden field name carrying the resulting image URL(s) to the server action. */
  field: string;
  label?: string;
  hint?: string;
  multiple?: boolean;
  /** Already-stored image URLs (edit mode). */
  existing?: string[];
  max?: number;
  disabled?: boolean;
  disabledReason?: string;
  /** Lets the parent form block submission while uploads are in flight. */
  onBusyChange?: (busy: boolean) => void;
};

type Item = { url: string; name: string };
type Failure = { name: string; message: string };

const MAX_BYTES = 12 * 1024 * 1024;

/**
 * Turns the upload library errors into something an admin can act on.
 * The two that actually happen are a store created with private access, and a
 * refused token request (signed out, or no store connected at all).
 */
function uploadError(error: unknown, t: { privateStore: string; tokenRefused: string; failed: string }) {
  const message = error instanceof Error ? error.message : String(error);
  if (/private/i.test(message)) return t.privateStore;
  if (/client token/i.test(message)) return t.tokenRefused;
  return message || t.failed;
}

/**
 * Uploads images straight from the browser to Vercel Blob, then posts the
 * resulting URLs with the form. Keeping the bytes out of the server action
 * avoids the 4.5 MB serverless request-body limit.
 */
export default function ImageUploader({
  field,
  label = 'Images',
  hint,
  multiple = false,
  existing = [],
  max = 10,
  disabled = false,
  disabledReason,
  onBusyChange,
}: Props) {
  const { dict } = useI18n();
  const t = dict.admin.upload;
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>(existing.map((url) => ({ url, name: url })));
  const [pending, setPending] = useState<string[]>([]);
  const [failures, setFailures] = useState<Failure[]>([]);
  const [dragging, setDragging] = useState(false);

  const setBusy = (busy: boolean) => onBusyChange?.(busy);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList).filter((file) => file.type.startsWith('image/'));
    if (files.length === 0) return;

    const room = multiple ? Math.max(0, max - items.length) : 1;
    const batch = files.slice(0, room);

    const rejected: Failure[] = files.slice(room).map((file) => ({
      name: file.name,
      message: `Only ${max} image${max === 1 ? '' : 's'} allowed.`,
    }));

    setFailures(rejected);
    setPending(batch.map((file) => file.name));
    setBusy(true);

    for (const file of batch) {
      if (file.size > MAX_BYTES) {
        setFailures((current) => [
          ...current,
          { name: file.name, message: t.tooLarge },
        ]);
        setPending((current) => current.filter((name) => name !== file.name));
        continue;
      }

      try {
        const blob = await upload(file.name, file, {
          access: 'public',
          handleUploadUrl: '/api/blob/upload',
          contentType: file.type,
        });
        setItems((current) =>
          multiple ? [...current, { url: blob.url, name: file.name }] : [{ url: blob.url, name: file.name }],
        );
      } catch (error) {
        setFailures((current) => [...current, { name: file.name, message: uploadError(error, t) }]);
      } finally {
        setPending((current) => current.filter((name) => name !== file.name));
      }
    }

    setBusy(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const remove = (url: string) => setItems((current) => current.filter((item) => item.url !== url));

  const uploading = pending.length > 0;

  return (
    <div>
      <p className="label">{label}</p>

      {/* Hidden fields the server action reads */}
      {items.map((item) => (
        <input key={item.url} type="hidden" name={field} value={item.url} />
      ))}
      {/* Marks "the admin cleared the single image" for single-image fields */}
      {!multiple && items.length === 0 ? <input type="hidden" name={field} value="" /> : null}

      {items.length > 0 ? (
        <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {items.map((item, index) => (
            <div
              key={item.url}
              className="group relative aspect-square overflow-hidden border border-silver-300 dark:border-white/10"
            >
              <Image src={item.url} alt="" fill sizes="140px" className="object-cover" />
              {multiple && index === 0 ? (
                <span className="absolute bottom-0 left-0 right-0 bg-forest-700/90 py-0.5 text-center text-[9px] font-semibold uppercase tracking-[0.1em] text-silver-50">
                  {t.cover}
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => remove(item.url)}
  aria-label={t.removeImage}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center bg-gunmetal-900/85 text-silver-50 transition-colors hover:bg-red-700"
              >
                <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <label
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled) void handleFiles(event.dataTransfer.files);
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center border-2 border-dashed px-6 py-8 text-center transition-colors',
          disabled
            ? 'cursor-not-allowed border-silver-300 dark:border-white/10 bg-silver-100 dark:bg-gunmetal-950 opacity-70'
            : dragging
              ? 'border-forest-600 bg-forest-50 dark:bg-forest-900/40'
              : 'border-silver-400 dark:border-white/15 bg-white dark:bg-gunmetal-900 hover:border-forest-500 hover:bg-forest-50/40',
        )}
      >
        {uploading ? (
          <svg viewBox="0 0 24 24" className="h-7 w-7 animate-spin text-forest-600" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3a9 9 0 1 0 9 9" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-7 w-7 text-silver-600 dark:text-silver-500" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 16V4m0 0L8 8m4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" />
          </svg>
        )}

        <span className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-gunmetal-700 dark:text-silver-300">
          {disabled
            ? t.unavailable
            : uploading
              ? `${t.uploading} ${pending.length}…`
              : multiple
                ? t.clickOrDrop
                : t.clickOrDropOne}
        </span>
        <span className="mt-1.5 text-[11px] text-silver-700 dark:text-silver-500">
          {disabled ? disabledReason : (hint ?? t.hint)}
        </span>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          disabled={disabled || uploading}
          onChange={(event) => void handleFiles(event.target.files)}
          className="sr-only"
        />
      </label>

      {uploading ? (
        <ul className="mt-3 space-y-1">
          {pending.map((name) => (
            <li key={name} className="flex items-center gap-2 text-[11px] text-gunmetal-600 dark:text-silver-400">
              <span className="h-1.5 w-1.5 animate-pulse bg-forest-600" />
              {name}
            </li>
          ))}
        </ul>
      ) : null}

      {failures.length > 0 ? (
        <ul className="mt-3 space-y-1">
          {failures.map((failure) => (
            <li key={`${failure.name}-${failure.message}`} className="text-[11px] text-red-700">
              {failure.name}: {failure.message}
            </li>
          ))}
        </ul>
      ) : null}

      {multiple ? (
        <p className="mt-3 text-[11px] text-silver-700 dark:text-silver-500">
          {items.length}/{max} {t.imagesOf}
        </p>
      ) : null}
    </div>
  );
}
