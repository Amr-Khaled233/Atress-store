'use client';

import type { ActionState } from '@/app/admin/actions';
import { useI18n } from '@/components/LocaleProvider';

/**
 * Server actions return message keys such as `msg.emailTaken` rather than
 * finished sentences, so the same action reads correctly in either language.
 * Anything that is not a known key is shown as-is, which keeps unexpected
 * runtime errors visible instead of swallowing them.
 */
export default function FormMessage({ state }: { state: ActionState }) {
  const { dict } = useI18n();

  if (!state?.error && !state?.success) return null;

  const raw = state.error ?? state.success ?? '';
  const isError = Boolean(state.error);

  const messages = dict.admin.msg as Record<string, string>;
  const key = raw.startsWith('msg.') ? raw.slice(4) : null;
  const text = key ? (messages[key] ?? raw) : raw;

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={
        isError
          ? 'flex items-start gap-3 border-s-2 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-300'
          : 'flex items-start gap-3 border-s-2 border-forest-600 bg-forest-50 px-4 py-3 text-sm text-forest-800 dark:bg-forest-900/40 dark:text-forest-300'
      }
    >
      <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
        {isError ? (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4M12 16h.01" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="m8 12 3 3 5-6" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </svg>
      <span>{text}</span>
    </div>
  );
}
