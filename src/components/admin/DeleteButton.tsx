'use client';

import { useFormStatus } from 'react-dom';

import { cn } from '@/lib/utils';

type Props = {
  /** Server action bound to the enclosing form. */
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  confirmMessage: string;
  label?: string;
  className?: string;
  iconOnly?: boolean;
};

function Button({ label, iconOnly, className }: Pick<Props, 'label' | 'iconOnly' | 'className'>) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      title={label}
      className={cn(
        'inline-flex items-center justify-center gap-2 border border-silver-400 dark:border-white/15 text-[10px] font-semibold uppercase tracking-[0.14em] text-gunmetal-600 dark:text-silver-400 transition-colors hover:border-red-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-50',
        iconOnly ? 'h-9 w-9' : 'px-3 py-2',
        className,
      )}
    >
      {pending ? (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M12 3a9 9 0 1 0 9 9" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {iconOnly ? <span className="sr-only">{label}</span> : !pending && label}
    </button>
  );
}

/** Delete form with a native confirm() guard before the action runs. */
export default function DeleteButton({
  action,
  id,
  confirmMessage,
  label = 'Delete',
  className,
  iconOnly = false,
}: Props) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
      className="inline-flex"
    >
      <input type="hidden" name="id" value={id} />
      <Button label={label} iconOnly={iconOnly} className={className} />
    </form>
  );
}
