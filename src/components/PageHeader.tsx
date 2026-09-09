import Link from 'next/link';

type Crumb = { label: string; href?: string };

type Props = {
  eyebrow?: string;
  title: string;
  description?: string | null;
  breadcrumbs?: Crumb[];
  meta?: string;
};

export default function PageHeader({ eyebrow, title, description, breadcrumbs, meta }: Props) {
  return (
    <section className="relative overflow-hidden border-b border-white/5 bg-forest-deep">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="container-page relative py-12 sm:py-16">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-silver-500">
              {breadcrumbs.map((crumb, index) => (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-2">
                  {crumb.href ? (
                    <Link href={crumb.href} className="transition-colors hover:text-forest-200">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-silver-300">{crumb.label}</span>
                  )}
                  {index < breadcrumbs.length - 1 ? <span aria-hidden="true">/</span> : null}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        {eyebrow ? <p className="eyebrow text-forest-200">{eyebrow}</p> : null}

        <h1 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-silver-50 sm:text-4xl lg:text-5xl">
          {title}
        </h1>

        <div className="mt-5 h-px w-16 bg-gradient-to-r from-gold-500 to-transparent" />

        {description ? (
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-silver-400 sm:text-base">
            {description}
          </p>
        ) : null}

        {meta ? (
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-silver-500">
            {meta}
          </p>
        ) : null}
      </div>
    </section>
  );
}
