'use client';

import { createContext, useContext } from 'react';

import {
  DEFAULT_LOCALE,
  getDictionary,
  type Dictionary,
  type Locale,
} from '@/lib/i18n/dictionaries';

type LocaleContextValue = {
  locale: Locale;
  dict: Dictionary;
  dir: 'ltr' | 'rtl';
};

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  dict: getDictionary(DEFAULT_LOCALE),
  dir: 'ltr',
});

/** Makes the active language available to client components. */
export default function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  return (
    <LocaleContext.Provider
      value={{ locale, dict: getDictionary(locale), dir: locale === 'ar' ? 'rtl' : 'ltr' }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useI18n() {
  return useContext(LocaleContext);
}
