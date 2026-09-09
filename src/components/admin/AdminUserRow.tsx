'use client';

import { useActionState, useState } from 'react';

import {
  deleteAdminAction,
  setAdminPasswordAction,
  updateAdminAction,
  type ActionState,
} from '@/app/admin/actions';
import DeleteButton from '@/components/admin/DeleteButton';
import FormMessage from '@/components/admin/FormMessage';
import SubmitButton from '@/components/admin/SubmitButton';
import { cn, formatDate } from '@/lib/utils';

export type AdminRow = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

type Props = {
  admin: AdminRow;
  /** True for the account currently signed in. */
  isSelf: boolean;
  /** Deleting is blocked when only one admin is left. */
  isOnlyAdmin: boolean;
};

export default function AdminUserRow({ admin, isSelf, isOnlyAdmin }: Props) {
  const [panel, setPanel] = useState<'none' | 'details' | 'password'>('none');

  const [detailsState, detailsAction] = useActionState<ActionState, FormData>(
    updateAdminAction,
    null,
  );
  const [passwordState, passwordAction] = useActionState<ActionState, FormData>(
    setAdminPasswordAction,
    null,
  );

  const toggle = (next: 'details' | 'password') =>
    setPanel((current) => (current === next ? 'none' : next));

  return (
    <li className="border border-silver-300 bg-white shadow-card dark:border-white/10 dark:bg-gunmetal-900">
      <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-forest-700 font-display text-base font-bold text-silver-50">
          {admin.name.slice(0, 1).toUpperCase()}
        </span>

        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 font-medium text-gunmetal-900 dark:text-silver-50">
            {admin.name}
            {isSelf ? (
              <span className="badge bg-forest-50 text-forest-800 ring-1 ring-forest-200 dark:bg-forest-900/40 dark:text-forest-300">
                You
              </span>
            ) : null}
          </p>
          <p className="truncate text-sm text-gunmetal-600 dark:text-silver-400">{admin.email}</p>
          <p className="mt-0.5 text-[11px] text-silver-700 dark:text-silver-500">
            Added {formatDate(admin.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggle('details')}
            className={cn('btn-outline btn-sm', panel === 'details' && 'bg-gunmetal-900 text-silver-50')}
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => toggle('password')}
            className={cn('btn-outline btn-sm', panel === 'password' && 'bg-gunmetal-900 text-silver-50')}
          >
            Set password
          </button>

          {isSelf || isOnlyAdmin ? (
            <span
              title={
                isSelf
                  ? 'You cannot remove your own account while signed in.'
                  : 'The last admin account cannot be removed.'
              }
              className="inline-flex cursor-not-allowed items-center border border-silver-300 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-silver-500 dark:border-white/10"
            >
              Remove
            </span>
          ) : (
            <DeleteButton
              action={deleteAdminAction}
              id={admin.id}
              label="Remove"
              confirmMessage={`Remove ${admin.email}? They lose access to the dashboard immediately.`}
            />
          )}
        </div>
      </div>

      <form
        action={detailsAction}
        hidden={panel !== 'details'}
        className="space-y-4 border-t border-silver-300 p-4 dark:border-white/10 sm:p-5"
      >
          <input type="hidden" name="id" value={admin.id} />
          <FormMessage state={detailsState} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`name-${admin.id}`} className="label">
                Name
              </label>
              <input
                id={`name-${admin.id}`}
                name="name"
                defaultValue={admin.name}
                className="input"
              />
            </div>
            <div>
              <label htmlFor={`email-${admin.id}`} className="label">
                Email address
              </label>
              <input
                id={`email-${admin.id}`}
                name="email"
                type="email"
                defaultValue={admin.email}
                className="input"
              />
            </div>
          </div>

        <div className="flex justify-end">
          <SubmitButton variant="dark">Save changes</SubmitButton>
        </div>
      </form>

      <form
        action={passwordAction}
        hidden={panel !== 'password'}
        className="space-y-4 border-t border-silver-300 p-4 dark:border-white/10 sm:p-5"
      >
          <input type="hidden" name="id" value={admin.id} />
          <FormMessage state={passwordState} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`pass-${admin.id}`} className="label">
                New password
              </label>
              <input
                id={`pass-${admin.id}`}
                name="password"
                type="text"
                minLength={8}
                required
                autoComplete="off"
                placeholder="At least 8 characters"
                className="input"
              />
            </div>
            <div>
              <label htmlFor={`pass2-${admin.id}`} className="label">
                Confirm password
              </label>
              <input
                id={`pass2-${admin.id}`}
                name="confirmPassword"
                type="text"
                minLength={8}
                required
                autoComplete="off"
                className="input"
              />
            </div>
          </div>

          <p className="text-[11px] text-silver-700 dark:text-silver-500">
            {isSelf
              ? 'This replaces your own password. You stay signed in.'
              : 'The password is shown as you type so you can copy it and send it to them.'}
          </p>

        <div className="flex justify-end">
          <SubmitButton variant="dark">Set password</SubmitButton>
        </div>
      </form>
    </li>
  );
}
