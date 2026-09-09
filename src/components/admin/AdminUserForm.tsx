'use client';

import { useActionState, useState } from 'react';

import { createAdminAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import SubmitButton from '@/components/admin/SubmitButton';

/** Suggests a password strong enough to hand over as-is. */
function suggestPassword() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const values = new Uint32Array(14);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => alphabet[value % alphabet.length]).join('');
}

export default function AdminUserForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(createAdminAction, null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [visible, setVisible] = useState(false);

  const generate = () => {
    const next = suggestPassword();
    setPassword(next);
    setConfirm(next);
    setVisible(true);
  };

  return (
    <form action={formAction} className="space-y-5">
      <FormMessage state={state} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="new-admin-name" className="label">
            Name
          </label>
          <input
            id="new-admin-name"
            name="name"
            placeholder="Ahmed"
            autoComplete="off"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="new-admin-email" className="label">
            Email address *
          </label>
          <input
            id="new-admin-email"
            name="email"
            type="email"
            required
            placeholder="name@example.com"
            autoComplete="off"
            className="input"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="new-admin-password" className="label">
            Password *
          </label>
          <input
            id="new-admin-password"
            name="password"
            type={visible ? 'text' : 'password'}
            minLength={8}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="new-admin-confirm" className="label">
            Confirm password *
          </label>
          <input
            id="new-admin-confirm"
            name="confirmPassword"
            type={visible ? 'text' : 'password'}
            minLength={8}
            required
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password"
            className="input"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={generate}
          className="text-[11px] font-semibold uppercase tracking-[0.12em] text-forest-700 underline hover:text-forest-900 dark:text-forest-300"
        >
          Generate a strong password
        </button>
        <label className="flex cursor-pointer items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-gunmetal-600 dark:text-silver-400">
          <input
            type="checkbox"
            checked={visible}
            onChange={(event) => setVisible(event.target.checked)}
            className="checkbox"
          />
          Show passwords
        </label>
      </div>

      <p className="text-[11px] leading-relaxed text-silver-700 dark:text-silver-500">
        At least 8 characters. You choose the password here and pass it to them yourself, so write it
        down before saving. They can change it later from Settings.
      </p>

      <div className="flex justify-end">
        <SubmitButton pendingLabel="Creating…">Create admin account</SubmitButton>
      </div>
    </form>
  );
}
