'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiFetch } from '@/services/api';
import { clearServerAuthToken, getServerAuthToken, setServerAuthToken } from '@/lib/cookies';
import { loginSchema, profileSchema, registerSchema } from '@/schemas/auth';
import type { ActionResult, User } from '@/types/cinema';

export async function registerUser(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}): Promise<ActionResult<{ user: User }>> {
  const parsed = registerSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Ошибка валидации' };
    default: {
      try {
        const res = await apiFetch<{ user: User; token: string }>('/api/auth/register', {
          method: 'POST',
          body: {
            name: parsed.data.name,
            email: parsed.data.email,
            phone: parsed.data.phone,
            password: parsed.data.password
          }
        });
        await setServerAuthToken(res.token);
        revalidatePath('/');
        revalidatePath('/profile');
        return { ok: true, data: { user: res.user } };
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Не удалось завершить регистрацию';
        return { ok: false, error: message };
      }
    }
  }
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<ActionResult<{ user: User }>> {
  const parsed = loginSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Ошибка валидации' };
    default: {
      try {
        const res = await apiFetch<{ user: User; token: string }>('/api/auth/login', {
          method: 'POST',
          body: parsed.data
        });
        await setServerAuthToken(res.token);
        revalidatePath('/');
        revalidatePath('/profile');
        return { ok: true, data: { user: res.user } };
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Не удалось войти';
        return { ok: false, error: message };
      }
    }
  }
}

export async function loginAdmin(input: {
  email: string;
  password: string;
}): Promise<ActionResult<{ user: User }>> {
  const parsed = loginSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Ошибка валидации' };
    default: {
      try {
        const res = await apiFetch<{ user: User; token: string }>('/api/auth/admin-login', {
          method: 'POST',
          body: parsed.data
        });
        await setServerAuthToken(res.token);
        revalidatePath('/admin');
        revalidatePath('/');
        return { ok: true, data: { user: res.user } };
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Ошибка входа администратора';
        return { ok: false, error: message };
      }
    }
  }
}

export async function logoutUser(): Promise<ActionResult<null>> {
  try {
    const token = await getServerAuthToken();
    token && await apiFetch('/api/auth/logout', { method: 'POST', token });
  } catch {
  }
  await clearServerAuthToken();
  revalidatePath('/');
  revalidatePath('/profile');
  revalidatePath('/admin');
  return { ok: true, data: null };
}

export async function updateProfile(input: {
  name: string;
  phone: string;
  newPassword?: string;
}): Promise<ActionResult<{ user: User }>> {
  const parsed = profileSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Ошибка валидации' };
    default: {
      const token = await getServerAuthToken();
      switch (Boolean(token)) {
        case false:
          return { ok: false, error: 'Требуется авторизация' };
        default: {
          try {
            const res = await apiFetch<{ user: User }>('/api/auth/profile', {
              method: 'PUT',
              token,
              body: parsed.data
            });
            revalidatePath('/profile');
            revalidatePath('/');
            return { ok: true, data: { user: res.user } };
          } catch (err) {
            const message = err instanceof ApiError ? err.message : 'Не удалось обновить профиль';
            return { ok: false, error: message };
          }
        }
      }
    }
  }
}
