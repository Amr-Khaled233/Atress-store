'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'atrees-theme';

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* storage blocked — the choice just won't persist */
  }
}

/**
 * Light / dark switch. The initial class is set by ThemeScript before paint,
 * so this component only reads the current state after mounting — which keeps
 * the server and client markup identical and avoids a hydration mismatch.
 */
export default function ThemeToggle({
  className,
  variant = 'dark',
}: {
  className?: string;
  /** `light` = sits on a dark surface. */
  variant?: 'light' | 'dark';
}) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');

    // Follow the OS while the visitor has not made an explicit choice.
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem(STORAGE_KEY)) return;
      } catch {
        /* ignore */
      }
      const next: Theme = event.matches ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', event.matches);
      document.documentElement.style.colorScheme = next;
      setTheme(next);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    setTheme(next);
  };

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={cn(
        'flex h-11 w-11 items-center justify-center border transition-colors',
        variant === 'light'
          ? 'border-white/15 text-silver-300 hover:border-forest-300 hover:text-white'
          : 'border-silver-400 text-gunmetal-700 hover:border-forest-600 hover:text-forest-700 dark:border-white/15 dark:text-silver-300 dark:hover:border-forest-300 dark:hover:text-white',
        className,
      )}
    >
      {/* Render nothing icon-wise until mounted, so SSR and client agree. */}
      <svg
        viewBox="0 0 24 24"
        className={cn('h-[18px] w-[18px] transition-opacity', theme === null && 'opacity-0')}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        {isDark ? (
          // Sun — click to go light
          <>
            <circle cx="12" cy="12" r="4" />
            <path
              d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"
              strokeLinecap="round"
            />
          </>
        ) : (
          // Moon — click to go dark
          <path
            d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </button>
  );
}
