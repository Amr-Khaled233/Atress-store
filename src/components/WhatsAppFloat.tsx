'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { WhatsappGlyph } from '@/components/Header';
import { useI18n } from '@/components/LocaleProvider';
import { cn, whatsappLink } from '@/lib/utils';

type Props = {
  number: string;
  message: string;
};

/**
 * Floating WhatsApp button — present on every storefront page (hidden inside
 * /admin). Opens a direct chat with the number configured in the dashboard.
 */
export default function WhatsAppFloat({ number, message }: Props) {
  const { dict } = useI18n();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [showLabel, setShowLabel] = useState(false);

  useEffect(() => {
    const enter = setTimeout(() => setMounted(true), 400);
    // Nudge the visitor once with an expanded label, then collapse to the bubble.
    const open = setTimeout(() => setShowLabel(true), 1800);
    const close = setTimeout(() => setShowLabel(false), 7000);
    return () => {
      clearTimeout(enter);
      clearTimeout(open);
      clearTimeout(close);
    };
  }, []);

  if (pathname?.startsWith('/admin')) return null;

  const digits = number.replace(/\D/g, '');
  if (!digits) return null;

  return (
    <div
      className={cn(
        'fixed bottom-5 end-4 z-40 transition-all duration-500 sm:bottom-7 sm:end-7',
        mounted ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
      )}
    >
      <a
        href={whatsappLink(number, message)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={dict.common.whatsappAria}
        onMouseEnter={() => setShowLabel(true)}
        onMouseLeave={() => setShowLabel(false)}
        className="group relative flex items-center"
      >
        {/* Pulsing halo */}
        <span className="absolute end-0 h-14 w-14 rounded-full bg-[#1FA855]/40 animate-pulse-ring" />

        <span
          className={cn(
            'me-[-28px] hidden items-center whitespace-nowrap rounded-full bg-gunmetal-900 py-2.5 ps-4 pe-9 text-[11px] font-semibold uppercase tracking-[0.14em] text-silver-50 shadow-lift transition-all duration-300 sm:flex',
            showLabel ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-4 opacity-0 rtl:-translate-x-4',
          )}
        >
          {dict.common.chatWithUs}
        </span>

        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-lift ring-4 ring-white/70 transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
          <WhatsappGlyph className="h-7 w-7" />
        </span>
      </a>
    </div>
  );
}
