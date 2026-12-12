import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, CheckCircle2, Clock, MapPin, QrCode, Ticket } from 'lucide-react';
import { fetchBookingById } from '@/services/cinemaService';
import { getServerAuthToken } from '@/lib/cookies';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary, localizeMovie } from '@/lib/i18n';
import { formatFullDate, formatPriceTjs, getBookingStatusLabel } from '@/lib/format';
import { PrintTicketButton } from '@/components/booking/PrintTicketButton';

export const dynamic = 'force-dynamic';

export default async function BookingConfirmationPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [token, locale] = await Promise.all([getServerAuthToken(), getServerLocale()]);
  const t = getDictionary(locale);

  let booking = null;
  try {
    booking = await fetchBookingById(id, token);
  } catch {
    notFound();
  }

  const movieTitle = booking.movie ? localizeMovie(booking.movie, locale).title : 'KinoLux';

  return (
    <div className="container" style={{ paddingTop: 44, paddingBottom: 72 }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 999, background: 'rgba(34, 197, 94, 0.14)', border: '1px solid rgba(34, 197, 94, 0.35)', color: '#4ade80', fontWeight: 700, fontSize: 13, marginBottom: 14 }}>
          <CheckCircle2 size={16} />
          <span>{t.booking.confirmedBadge}</span>
        </div>
        <h1 className="section-title">{t.booking.ticketReadyTitle}</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>{t.booking.ticketReadySub}</p>
      </div>

      <article className="ticket-card">
        <div className="ticket-header">
          <div>
            <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.14em', opacity: 0.85 }}>
              {t.booking.eTicketHeader}
            </div>
            <div style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 24, fontWeight: 900, marginTop: 4 }}>
              {movieTitle}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{t.booking.bookingCode}</div>
            <div style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 22, fontWeight: 900, letterSpacing: '0.06em' }}>
              {booking.bookingCode}
            </div>
          </div>
        </div>

        <div className="ticket-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 24, alignItems: 'center' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
              <div>
                <div className="spec-label">{t.booking.cinema}</div>
                <div className="spec-value" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                  <MapPin size={14} style={{ color: 'var(--accent-primary)' }} />
                  {booking.cinema?.name ?? 'KinoLux'}
                </div>
              </div>
              <div>
                <div className="spec-label">{t.booking.hall}</div>
                <div className="spec-value" style={{ marginTop: 3 }}>
                  {booking.hall?.name ?? 'Hall'} ({booking.session?.format ?? '2D'})
                </div>
              </div>
              <div>
                <div className="spec-label">{t.booking.date}</div>
                <div className="spec-value" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                  <CalendarDays size={14} style={{ color: 'var(--accent-gold)' }} />
                  {formatFullDate(booking.date, locale)}
                </div>
              </div>
              <div>
                <div className="spec-label">{t.booking.time}</div>
                <div className="spec-value" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                  <Clock size={14} style={{ color: 'var(--accent-gold)' }} />
                  {booking.time}
                </div>
              </div>
            </div>

            <div style={{ padding: 14, borderRadius: 14, background: '#fff', color: '#0b0c10', display: 'grid', placeItems: 'center' }}>
              <QrCode size={84} strokeWidth={1.6} />
              <span style={{ fontSize: 10, fontWeight: 800, marginTop: 4 }}>{booking.bookingCode}</span>
            </div>
          </div>

          <div className="ticket-divider" />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div className="spec-label" style={{ marginBottom: 8 }}>
                {t.booking.selectedSeats} ({booking.seats.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {booking.seats.map((seat) => (
                  <span key={seat.seatId} className={seat.type === 'vip' ? 'badge badge-gold' : 'badge badge-glass'}>
                    {t.booking.rowWord} {seat.row}, {t.booking.seatWord} {seat.seat} • {formatPriceTjs(seat.price, locale)}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div className="spec-label">{t.booking.status}</div>
              <div style={{ marginTop: 4 }}>
                <span className={booking.status === 'confirmed' ? 'badge badge-green' : 'badge badge-red'}>
                  {getBookingStatusLabel(booking.status, locale)}
                </span>
              </div>
            </div>
          </div>

          <div className="ticket-divider" />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              <div>{t.booking.viewer}: <strong style={{ color: '#fff' }}>{booking.customerName}</strong></div>
              <div>{booking.customerEmail} • {booking.customerPhone}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="spec-label">{t.booking.totalCost}</div>
              <div style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 28, fontWeight: 900, color: 'var(--accent-gold)' }}>
                {formatPriceTjs(booking.totalPrice, locale)}
              </div>
            </div>
          </div>
        </div>
      </article>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
        <PrintTicketButton />
        <Link href="/profile/bookings" className="btn btn-primary">
          <Ticket size={16} />
          <span>{t.booking.myBookings}</span>
        </Link>
        <Link href="/" className="btn btn-ghost">
          {t.booking.backHome}
        </Link>
      </div>
    </div>
  );
}
