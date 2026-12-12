'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiFetch } from '@/services/api';
import { getServerAuthToken } from '@/lib/cookies';
import { bookingCheckoutSchema } from '@/schemas/cinema';
import type { ActionResult, Booking, BookingStatus } from '@/types/cinema';

export async function createBooking(input: {
  sessionId: string;
  seats: Array<{ row: number; seat: number }>;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}): Promise<ActionResult<Booking>> {
  const parsed = bookingCheckoutSchema.safeParse({
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    customerPhone: input.customerPhone
  });

  switch (true) {
    case !parsed.success:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Проверьте контактные данные' };
    case !Array.isArray(input.seats):
    case input.seats.length === 0:
      return { ok: false, error: 'Выберите хотя бы одно место' };
    default: {
      const token = await getServerAuthToken();
      try {
        const booking = await apiFetch<Booking>('/api/bookings', {
          method: 'POST',
          token,
          body: {
            sessionId: input.sessionId,
            seats: input.seats,
            customerName: parsed.data.customerName,
            customerEmail: parsed.data.customerEmail,
            customerPhone: parsed.data.customerPhone
          }
        });
        revalidatePath(`/booking/${input.sessionId}`);
        revalidatePath('/profile');
        revalidatePath('/profile/bookings');
        revalidatePath('/admin');
        revalidatePath('/admin/bookings');
        return { ok: true, data: booking };
      } catch (err) {
        const isApi = err instanceof ApiError;
        return {
          ok: false,
          error: isApi ? err.message : 'Не удалось оформить бронирование',
          conflictingSeats: isApi ? err.conflictingSeats : undefined
        };
      }
    }
  }
}

export async function cancelBooking(bookingId: string): Promise<ActionResult<Booking>> {
  const token = await getServerAuthToken();
  switch (Boolean(token)) {
    case false:
      return { ok: false, error: 'Требуется авторизация' };
    default: {
      try {
        const booking = await apiFetch<Booking>(`/api/bookings/${encodeURIComponent(bookingId)}/cancel`, {
          method: 'PUT',
          token
        });
        revalidatePath('/profile');
        revalidatePath('/profile/bookings');
        revalidatePath('/admin');
        revalidatePath('/admin/bookings');
        revalidatePath(`/booking/${booking.sessionId}`);
        return { ok: true, data: booking };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Не удалось отменить бронирование' };
      }
    }
  }
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus
): Promise<ActionResult<Booking>> {
  const token = await getServerAuthToken();
  switch (Boolean(token)) {
    case false:
      return { ok: false, error: 'Требуется вход администратора' };
    default: {
      try {
        const booking = await apiFetch<Booking>(`/api/bookings/${encodeURIComponent(bookingId)}/status`, {
          method: 'PUT',
          token,
          body: { status }
        });
        revalidatePath('/admin');
        revalidatePath('/admin/bookings');
        revalidatePath('/profile/bookings');
        return { ok: true, data: booking };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Не удалось обновить статус' };
      }
    }
  }
}
