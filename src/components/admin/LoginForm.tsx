'use client';

import { useActionState, useState } from 'react';

import { loginAction, type ActionState } from '@/app/admin/actions';
import FormMessage from '@/components/admin/FormMessage';
import SubmitButton from '@/components/admin/SubmitButton';
import { useI18n } from '@/components/LocaleProvider';

export default function LoginForm({ next }: { next?: string }) {
  const { dict } = useI18n();
  const [state, formAction] = useActionState<ActionState, FormData>(loginAction, null);
  const [showPassword, setShowPassword] = useState(false);

  const t = dict.admin.login;

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={next ?? '/admin'} />

      <FormMessage state={state} />

      <div>
        <label htmlFor="email" className="label">
          {t.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          autoFocus
          dir="ltr"
          placeholder="admin@atrees.com"
          className="input"
        />
      </div>

      <div>
        <label htmlFor="password" className="label">
          {t.password}
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            dir="ltr"
            placeholder="••••••••"
            className="input pe-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? t.hidePassword : t.showPassword}
            /* `end-0` keeps the eye on the padded side in both directions. */
            className="absolute end-0 top-0 flex h-full w-11 items-center justify-center text-silver-600 transition-colors hover:text-forest-700 dark:text-silver-500 dark:hover:text-forest-300"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              {showPassword ? (
                <path d="M3 3l18 18M10.6 10.6a2 2 0 1 0 2.8 2.8M6.7 6.7A10.7 10.7 0 0 0 2 12s3.5 6 10 6c1.7 0 3.2-.4 4.5-1M17.3 17.3A10.7 10.7 0 0 0 22 12s-3.5-6-10-6" strokeLinecap="round" />
              ) : (
                <>
                  <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
                  <circle cx="12" cy="12" r="2.5" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      <SubmitButton className="w-full" pendingLabel={t.signingIn}>
        {t.signIn}
      </SubmitButton>
    </form>
  );
}
