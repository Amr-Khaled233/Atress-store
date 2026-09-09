'use client';

import { useActionState } from 'react';

import { changePasswordAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import SubmitButton from '@/components/admin/SubmitButton';

export default function PasswordForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(changePasswordAction, null);

  return (
    <form action={formAction} className="space-y-5">
      <FormMessage state={state} />

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="currentPassword" className="label">
            Current password
          </label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            className="input"
          />
        </div>
        <div>
          <label htmlFor="newPassword" className="label">
            New password
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className="input"
          />
        </div>
        <div>
          <label htmlFor="confirmPassword" className="label">
            Confirm new password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className="input"
          />
        </div>
      </div>

      <p className="text-[11px] text-silver-700 dark:text-silver-500">At least 8 characters.</p>

      <div className="flex justify-end">
        <SubmitButton variant="dark" pendingLabel="Updating…">
          Update password
        </SubmitButton>
      </div>
    </form>
  );
}
