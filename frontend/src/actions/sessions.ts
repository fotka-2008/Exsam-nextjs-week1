'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiFetch } from '@/services/api';
import { getServerAuthToken } from '@/lib/cookies';
import { sessionSchema, type SessionFormValues } from '@/schemas/cinema';
import type { ActionResult, Session } from '@/types/cinema';

function revalidateSessionRoutes() {
  revalidatePath('/');
  revalidatePath('/schedule');
  revalidatePath('/movies');
  revalidatePath('/admin');
  revalidatePath('/admin/sessions');
}

export async function createSession(input: SessionFormValues): Promise<ActionResult<Session>> {
  const parsed = sessionSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Проверьте параметры сеанса' };
    default: {
      const token = await getServerAuthToken();
      switch (Boolean(token)) {
        case false:
          return { ok: false, error: 'Требуется вход администратора' };
        default: {
          try {
            const session = await apiFetch<Session>('/api/sessions', {
              method: 'POST',
              token,
              body: parsed.data
            });
            revalidateSessionRoutes();
            return { ok: true, data: session };
          } catch (err) {
            return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка создания сеанса' };
          }
        }
      }
    }
  }
}

export async function updateSession(id: string, input: SessionFormValues): Promise<ActionResult<Session>> {
  const parsed = sessionSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Проверьте параметры сеанса' };
    default: {
      const token = await getServerAuthToken();
      switch (Boolean(token)) {
        case false:
          return { ok: false, error: 'Требуется вход администратора' };
        default: {
          try {
            const session = await apiFetch<Session>(`/api/sessions/${encodeURIComponent(id)}`, {
              method: 'PUT',
              token,
              body: parsed.data
            });
            revalidateSessionRoutes();
            return { ok: true, data: session };
          } catch (err) {
            return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка обновления сеанса' };
          }
        }
      }
    }
  }
}

export async function deleteSession(id: string): Promise<ActionResult<{ id: string }>> {
  const token = await getServerAuthToken();
  switch (Boolean(token)) {
    case false:
      return { ok: false, error: 'Требуется вход администратора' };
    default: {
      try {
        await apiFetch(`/api/sessions/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          token
        });
        revalidateSessionRoutes();
        return { ok: true, data: { id } };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка удаления сеанса' };
      }
    }
  }
}
