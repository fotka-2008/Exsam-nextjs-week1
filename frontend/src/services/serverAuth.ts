import { getServerAuthToken } from '@/lib/cookies';
import { apiFetch } from './api';
import type { User } from '@/types/cinema';

export async function getCurrentUser(): Promise<{ user: User | null; bookingsCount: number; token: string }> {
  const token = await getServerAuthToken();
  switch (Boolean(token)) {
    case false:
      return { user: null, bookingsCount: 0, token: '' };
    default: {
      try {
        const data = await apiFetch<{ user: User; bookingsCount: number }>('/api/auth/me', {
          token,
          cache: 'no-store'
        });
        return { user: data.user, bookingsCount: data.bookingsCount ?? 0, token };
      } catch {
        return { user: null, bookingsCount: 0, token: '' };
      }
    }
  }
}
