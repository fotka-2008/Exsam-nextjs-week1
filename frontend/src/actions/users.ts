'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiFetch } from '@/services/api';
import { getServerAuthToken } from '@/lib/cookies';
import type { ActionResult, User, UserStatus } from '@/types/cinema';

export async function updateUserStatus(userId: string, status: UserStatus): Promise<ActionResult<User>> {
  const token = await getServerAuthToken();
  switch (Boolean(token)) {
    case false:
      return { ok: false, error: 'Требуется вход администратора' };
    default: {
      try {
        const user = await apiFetch<User>(`/api/users/${encodeURIComponent(userId)}/status`, {
          method: 'PUT',
          token,
          body: { status }
        });
        revalidatePath('/admin');
        revalidatePath('/admin/users');
        return { ok: true, data: user };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Не удалось обновить статус пользователя' };
      }
    }
  }
}
