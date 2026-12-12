import { cookies } from 'next/headers';

export const AUTH_COOKIE_NAME = 'kinolux_token';

export async function getServerAuthToken(): Promise<string> {
  const store = await cookies();
  return store.get(AUTH_COOKIE_NAME)?.value ?? '';
}

export async function setServerAuthToken(token: string): Promise<void> {
  const store = await cookies();
  store.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function clearServerAuthToken(): Promise<void> {
  const store = await cookies();
  store.delete(AUTH_COOKIE_NAME);
}
