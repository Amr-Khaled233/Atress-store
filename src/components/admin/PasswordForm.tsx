'use client';

import { useActionState } from 'react';

import { changePasswordAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import SubmitButton from '@/components/admin/SubmitButton';
import { useI18n } from '@/components/LocaleProvider';

export default function PasswordForm() {
  const { dict } = useI18n();
  const t = dict.admin.settings;
  const [state, formAction] = useActionState<ActionState, FormData>(changePasswordAction, null);

  return (
    <form action={formAction} className="space-y-5">
      <FormMessage state={state} />

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="currentPassword" className="label">
            {t.currentPassword}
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
            {t.newPassword}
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
            {t.confirmPassword}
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

      <p className="text-[11px] text-silver-700 dark:text-silver-500">{t.passwordHint}</p>

      <div className="flex justify-end">
        <SubmitButton variant="dark" pendingLabel={t.updating}>
          {t.updatePassword}
        </SubmitButton>
      </div>
    </form>
  );
}
