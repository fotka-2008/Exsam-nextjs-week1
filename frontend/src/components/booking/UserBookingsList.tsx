'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CalendarDays, Clock, MapPin, Ticket, XCircle } from 'lucide-react';
import { cancelBooking } from '@/actions/bookings';
import { useUiStore } from '@/store/useUiStore';
import { useLocale } from '@/components/providers/LocaleProvider';
import { formatFullDate, formatPriceTjs, getBookingStatusLabel } from '@/lib/format';
import { localizeMovie } from '@/lib/i18n';
import type { Booking } from '@/types/cinema';

export function UserBookingsList({ initialBookings }: { initialBookings: Booking[] }) {
  const router = useRouter();
  const { locale, t } = useLocale();
  const pushToast = useUiStore((s) => s.pushToast);
  const [bookings, setBookings] = useState(initialBookings);
  const [cancellingId, setCancellingId] = useState('');

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    const res = await cancelBooking(bookingId);
    setCancellingId('');
    switch (res.ok) {
      case true:
        setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b)));
        pushToast('info', getBookingStatusLabel('cancelled', locale));
        router.refresh();
        return;
      default:
        pushToast('error', res.error ?? 'Error');
    }
  };

  switch (bookings.length === 0) {
    case true:
      return (
        <div className="empty-state">
          <Ticket size={40} style={{ color: 'var(--accent-primary)', margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: 19, marginBottom: 8 }}>{t.profile.emptyBookings}</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>{t.profile.emptyBookingsSub}</p>
          <Link href="/schedule" className="btn btn-primary">
            {t.profile.chooseSession}
          </Link>
        </div>
      );
    default:
      break;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {bookings.map((booking) => {
        const badgeClass = booking.status === 'confirmed'
          ? 'badge badge-green'
          : booking.status === 'cancelled'
            ? 'badge badge-red'
            : 'badge badge-gold';
        const title = booking.movie ? localizeMovie(booking.movie, locale).title : 'Movie';

        return (
          <article
            key={booking.id}
            className="card-panel"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 18 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 260, flex: 1 }}>
              {booking.movie?.posterUrl && (
                <img
                  src={booking.movie.posterUrl}
                  alt={title}
                  style={{ width: 64, height: 92, objectFit: 'cover', borderRadius: 10, flexShrink: 0 }}
                />
              )}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <span style={{ fontWeight: 800, fontSize: 17 }}>{title}</span>
                  <span className={badgeClass}>{getBookingStatusLabel(booking.status, locale)}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--accent-gold)', fontWeight: 700, marginBottom: 6 }}>
                  {t.profile.ticketCode}: {booking.bookingCode}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={13} />
                    {booking.cinema?.name ?? 'KinoLux'} • {booking.hall?.name ?? t.booking.hall}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <CalendarDays size={13} />
                    {formatFullDate(booking.date, locale)}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={13} />
                    {booking.time}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: '#fff', marginTop: 6 }}>
                  {t.profile.seatsPrefix}: {booking.seats.map((s) => `${t.booking.rowWord} ${s.row} / №${s.seat}`).join(', ')}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
              <div style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 20, fontWeight: 800, color: 'var(--accent-gold)' }}>
                {formatPriceTjs(booking.totalPrice, locale)}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Link href={`/booking/confirmation/${booking.id}`} className="btn btn-secondary btn-sm">
                  <Ticket size={14} />
                  <span>{t.profile.ticketBtn}</span>
                </Link>
                {booking.status === 'confirmed' && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={cancellingId === booking.id}
                    onClick={() => handleCancel(booking.id)}
                  >
                    <XCircle size={14} />
                    <span>{cancellingId === booking.id ? t.profile.cancelling : t.profile.cancelBtn}</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
