'use client';

import { createContext, useContext, useState, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { getDictionary, type Dictionary, type Locale } from '@/lib/i18n';
import { setLocaleAction } from '@/actions/locale';

interface LocaleContextValue {
  locale: Locale;
  t: Dictionary;
  isPending: boolean;
  setLocale: (next: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: 'ru',
  t: getDictionary('ru'),
  isPending: false,
  setLocale: () => undefined
});

export function LocaleProvider({
  initialLocale,
  children
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [isPending, startTransition] = useTransition();

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    startTransition(async () => {
      await setLocaleAction(next);
      router.refresh();
    });
  };

  return (
    <LocaleContext.Provider
      value={{
        locale,
        t: getDictionary(locale),
        isPending,
        setLocale
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
