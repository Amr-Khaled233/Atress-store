'use client';

import { useState } from 'react';

import { useI18n } from '@/components/LocaleProvider';

export type RepeaterField = {
  key: string;
  label: string;
  /** Right-to-left input for the Arabic half of a pair. */
  arabic?: boolean;
  multiline?: boolean;
  placeholder?: string;
};

type Row = Record<string, string>;

type Props = {
  /** Hidden field name that carries the rows as JSON. */
  name: string;
  fields: RepeaterField[];
  rows: Row[];
  addLabel: string;
  itemLabel: string;
  max?: number;
};

/**
 * Edits a list of repeated blocks (the About pillars, the home features…).
 *
 * The rows are posted as a single JSON string, which keeps the server action
 * simple and avoids inventing an indexed field-name convention.
 */
export default function Repeater({ name, fields, rows, addLabel, itemLabel, max = 8 }: Props) {
  const { dict } = useI18n();
  const blank = () => Object.fromEntries(fields.map((f) => [f.key, ''])) as Row;
  const [items, setItems] = useState<Row[]>(rows.length > 0 ? rows : [blank()]);

  const update = (index: number, key: string, value: string) =>
    setItems((current) => current.map((row, i) => (i === index ? { ...row, [key]: value } : row)));

  const remove = (index: number) => setItems((current) => current.filter((_, i) => i !== index));
  const move = (index: number, direction: -1 | 1) =>
    setItems((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(items)} />

      <ul className="space-y-4">
        {items.map((row, index) => (
          <li
            key={index}
            className="border border-silver-300 bg-silver-50 p-4 dark:border-white/10 dark:bg-gunmetal-950"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gunmetal-600 dark:text-silver-400">
                {itemLabel} {index + 1}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label="Move up"
                  className="flex h-8 w-8 items-center justify-center border border-silver-400 text-gunmetal-600 transition-colors hover:border-forest-600 disabled:opacity-40 dark:border-white/15 dark:text-silver-400"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 15l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === items.length - 1}
                  aria-label="Move down"
                  className="flex h-8 w-8 items-center justify-center border border-silver-400 text-gunmetal-600 transition-colors hover:border-forest-600 disabled:opacity-40 dark:border-white/15 dark:text-silver-400"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={dict.admin.common.delete}
                  className="flex h-8 w-8 items-center justify-center border border-silver-400 text-gunmetal-600 transition-colors hover:border-red-600 hover:text-red-700 dark:border-white/15 dark:text-silver-400"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((field) => (
                <div key={field.key}>
                  <label className="label">{field.label}</label>
                  {field.multiline ? (
                    <textarea
                      rows={3}
                      dir={field.arabic ? 'rtl' : undefined}
                      value={row[field.key] ?? ''}
                      placeholder={field.placeholder}
                      onChange={(event) => update(index, field.key, event.target.value)}
                      className={`textarea ${field.arabic ? 'font-arabic' : ''}`}
                    />
                  ) : (
                    <input
                      dir={field.arabic ? 'rtl' : undefined}
                      value={row[field.key] ?? ''}
                      placeholder={field.placeholder}
                      onChange={(event) => update(index, field.key, event.target.value)}
                      className={`input ${field.arabic ? 'font-arabic' : ''}`}
                    />
                  )}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>

      {items.length < max ? (
        <button
          type="button"
          onClick={() => setItems((current) => [...current, blank()])}
          className="btn-outline btn-sm mt-4"
        >
          {addLabel}
        </button>
      ) : null}
    </div>
  );
}
