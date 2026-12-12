'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiFetch } from '@/services/api';
import { getServerAuthToken } from '@/lib/cookies';
import { cinemaSchema, type CinemaFormValues } from '@/schemas/cinema';
import type { ActionResult, Cinema } from '@/types/cinema';

function buildCinemaPayload(values: CinemaFormValues) {
  return {
    name: values.name,
    city: values.city,
    address: values.address,
    phone: values.phone,
    workingHours: values.workingHours,
    description: values.description,
    amenities: String(values.amenitiesText ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    imageUrl: values.imageUrl ? values.imageUrl : '/posters/dune-echo.jpg'
  };
}

function revalidateCinemaRoutes() {
  revalidatePath('/');
  revalidatePath('/cinemas');
  revalidatePath('/schedule');
  revalidatePath('/admin');
  revalidatePath('/admin/cinemas');
}

export async function createCinema(input: CinemaFormValues): Promise<ActionResult<Cinema>> {
  const parsed = cinemaSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Проверьте данные кинотеатра' };
    default: {
      const token = await getServerAuthToken();
      switch (Boolean(token)) {
        case false:
          return { ok: false, error: 'Требуется вход администратора' };
        default: {
          try {
            const cinema = await apiFetch<Cinema>('/api/cinemas', {
              method: 'POST',
              token,
              body: buildCinemaPayload(parsed.data)
            });
            revalidateCinemaRoutes();
            return { ok: true, data: cinema };
          } catch (err) {
            return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка создания кинотеатра' };
          }
        }
      }
    }
  }
}

export async function updateCinema(id: string, input: CinemaFormValues): Promise<ActionResult<Cinema>> {
  const parsed = cinemaSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Проверьте данные кинотеатра' };
    default: {
      const token = await getServerAuthToken();
      switch (Boolean(token)) {
        case false:
          return { ok: false, error: 'Требуется вход администратора' };
        default: {
          try {
            const cinema = await apiFetch<Cinema>(`/api/cinemas/${encodeURIComponent(id)}`, {
              method: 'PUT',
              token,
              body: buildCinemaPayload(parsed.data)
            });
            revalidateCinemaRoutes();
            return { ok: true, data: cinema };
          } catch (err) {
            return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка обновления кинотеатра' };
          }
        }
      }
    }
  }
}

export async function deleteCinema(id: string): Promise<ActionResult<{ id: string }>> {
  const token = await getServerAuthToken();
  switch (Boolean(token)) {
    case false:
      return { ok: false, error: 'Требуется вход администратора' };
    default: {
      try {
        await apiFetch(`/api/cinemas/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          token
        });
        revalidateCinemaRoutes();
        return { ok: true, data: { id } };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка удаления кинотеатра' };
      }
    }
  }
}
