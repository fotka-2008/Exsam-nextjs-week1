import { cookies } from 'next/headers';
import { LANG_COOKIE_NAME, parseLocale, type Locale } from './i18n';

export async function getServerLocale(): Promise<Locale> {
  const store = await cookies();
  return parseLocale(store.get(LANG_COOKIE_NAME)?.value);
}
