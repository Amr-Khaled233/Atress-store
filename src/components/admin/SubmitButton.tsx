'use client';

import { useFormStatus } from 'react-dom';

import { cn } from '@/lib/utils';

type Props = {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
  variant?: 'primary' | 'dark' | 'outline' | 'danger';
  /** Blocks submission for reasons the form knows about (e.g. uploads in flight). */
  disabled?: boolean;
};

const VARIANTS = {
  primary: 'btn-primary',
  dark: 'btn-dark',
  outline: 'btn-outline',
  danger: 'btn-danger',
};

export default function SubmitButton({
  children,
  pendingLabel = 'Saving…',
  className,
  variant = 'primary',
  disabled = false,
}: Props) {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending || disabled} className={cn(VARIANTS[variant], className)}>
      {pending ? (
        <>
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 animate-spin" fill="none" strokeWidth="2.5" stroke="currentColor">
            <path d="M12 3a9 9 0 1 0 9 9" strokeLinecap="round" />
          </svg>
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
