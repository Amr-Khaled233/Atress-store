'use client';

import { useOptimistic, useTransition } from 'react';

import { toggleProductFlagAction } from '@/app/admin/actions';
import { cn } from '@/lib/utils';

type Props = {
  id: string;
  field: 'inStock' | 'featured' | 'isNew';
  value: boolean;
  withLabel?: boolean;
};

const LABELS: Record<Props['field'], [string, string]> = {
  inStock: ['In stock', 'Out of stock'],
  featured: ['Featured', 'Not featured'],
  isNew: ['New', 'Not new'],
};

/** Inline switch that flips a product flag straight from the table. */
export default function FlagToggle({ id, field, value, withLabel = false }: Props) {
  const [isPending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(value);

  const [onLabel, offLabel] = LABELS[field];

  const toggle = () => {
    const next = !optimistic;
    startTransition(async () => {
      setOptimistic(next);
      const form = new FormData();
      form.set('id', id);
      form.set('field', field);
      form.set('value', next ? 'true' : 'false');
      await toggleProductFlagAction(form);
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isPending}
      aria-pressed={optimistic}
      title={optimistic ? onLabel : offLabel}
      className={cn(
        'inline-flex items-center gap-2 transition-opacity',
        isPending && 'opacity-60',
        withLabel &&
          'border px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]',
        withLabel &&
          (optimistic
            ? 'border-forest-300 bg-forest-50 dark:bg-forest-900/40 text-forest-800 dark:text-forest-300'
            : 'border-silver-400 dark:border-white/15 bg-silver-100 dark:bg-gunmetal-950 text-gunmetal-500 dark:text-silver-500'),
      )}
    >
      <span
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors',
          optimistic ? 'bg-forest-600' : 'bg-silver-400',
        )}
      >
        <span
          className={cn(
            'absolute h-3.5 w-3.5 rounded-full bg-white dark:bg-gunmetal-900 transition-transform',
            optimistic ? 'translate-x-[1.15rem]' : 'translate-x-[0.2rem]',
          )}
        />
      </span>
      {withLabel ? (optimistic ? onLabel : offLabel) : <span className="sr-only">{optimistic ? onLabel : offLabel}</span>}
    </button>
  );
}
