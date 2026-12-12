'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiFetch } from '@/services/api';
import { getServerAuthToken } from '@/lib/cookies';
import { hallSchema, type HallFormValues } from '@/schemas/cinema';
import type { ActionResult, Hall } from '@/types/cinema';

function parseNumbers(text: string | undefined): number[] {
  return String(text ?? '')
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
}

function buildHallPayload(values: HallFormValues) {
  return {
    cinemaId: values.cinemaId,
    name: values.name,
    format: values.format,
    rows: values.rows,
    seatsPerRow: values.seatsPerRow,
    vipRows: parseNumbers(values.vipRowsText),
    aisleAfterSeats: parseNumbers(values.aisleAfterSeatsText)
  };
}

function revalidateHallRoutes() {
  revalidatePath('/cinemas');
  revalidatePath('/schedule');
  revalidatePath('/admin');
  revalidatePath('/admin/cinemas');
  revalidatePath('/admin/sessions');
}

export async function createHall(input: HallFormValues): Promise<ActionResult<Hall>> {
  const parsed = hallSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Проверьте данные зала' };
    default: {
      const token = await getServerAuthToken();
      switch (Boolean(token)) {
        case false:
          return { ok: false, error: 'Требуется вход администратора' };
        default: {
          try {
            const hall = await apiFetch<Hall>('/api/halls', {
              method: 'POST',
              token,
              body: buildHallPayload(parsed.data)
            });
            revalidateHallRoutes();
            return { ok: true, data: hall };
          } catch (err) {
            return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка создания зала' };
          }
        }
      }
    }
  }
}

export async function updateHall(id: string, input: HallFormValues): Promise<ActionResult<Hall>> {
  const parsed = hallSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Проверьте данные зала' };
    default: {
      const token = await getServerAuthToken();
      switch (Boolean(token)) {
        case false:
          return { ok: false, error: 'Требуется вход администратора' };
        default: {
          try {
            const hall = await apiFetch<Hall>(`/api/halls/${encodeURIComponent(id)}`, {
              method: 'PUT',
              token,
              body: buildHallPayload(parsed.data)
            });
            revalidateHallRoutes();
            return { ok: true, data: hall };
          } catch (err) {
            return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка обновления зала' };
          }
        }
      }
    }
  }
}

export async function deleteHall(id: string): Promise<ActionResult<{ id: string }>> {
  const token = await getServerAuthToken();
  switch (Boolean(token)) {
    case false:
      return { ok: false, error: 'Требуется вход администратора' };
    default: {
      try {
        await apiFetch(`/api/halls/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          token
        });
        revalidateHallRoutes();
        return { ok: true, data: { id } };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка удаления зала' };
      }
    }
  }
}
