import Link from 'next/link';

type Props = {
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
};

export default function EmptyState({ title, description, actionHref, actionLabel }: Props) {
  return (
    <div className="border border-dashed border-silver-400 dark:border-white/15 bg-white/60 px-6 py-16 text-center dark:bg-white/[0.03]">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center border border-silver-400 dark:border-white/15 text-silver-600 dark:text-silver-500">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M4 7l8-4 8 4v10l-8 4-8-4V7Z" strokeLinejoin="round" />
          <path d="M4 7l8 4 8-4M12 11v10" strokeLinejoin="round" />
        </svg>
      </div>
      <h3 className="font-display text-lg uppercase tracking-wide text-gunmetal-800 dark:text-silver-100">{title}</h3>
      {description ? (
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gunmetal-600 dark:text-silver-400">
          {description}
        </p>
      ) : null}
      {actionHref && actionLabel ? (
        <Link href={actionHref} className="btn-primary mt-7">
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
