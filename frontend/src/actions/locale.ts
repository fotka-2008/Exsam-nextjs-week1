'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { LANG_COOKIE_NAME, parseLocale, type Locale } from '@/lib/i18n';

export async function setLocaleAction(nextLocale: Locale): Promise<{ ok: boolean; locale: Locale }> {
  const safeLocale = parseLocale(nextLocale);
  const store = await cookies();
  store.set(LANG_COOKIE_NAME, safeLocale, {
    httpOnly: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365
  });
  revalidatePath('/', 'layout');
  return { ok: true, locale: safeLocale };
}
