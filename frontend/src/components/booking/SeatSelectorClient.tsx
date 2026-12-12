'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  Ticket,
  Trash2
} from 'lucide-react';
import { useSessionSeatsQuery } from '@/hooks/useCinemaQueries';
import { useBookingStore } from '@/store/useBookingStore';
import { useUiStore } from '@/store/useUiStore';
import { useLocale } from '@/components/providers/LocaleProvider';
import { createBooking } from '@/actions/bookings';
import { bookingCheckoutSchema, type BookingCheckoutValues } from '@/schemas/cinema';
import { formatFullDate, formatPriceTjs } from '@/lib/format';
import { localizeMovie } from '@/lib/i18n';
import type { Session, SessionSeatsSnapshot, User } from '@/types/cinema';

interface SeatSelectorClientProps {
  session: Session;
  initialSeats: SessionSeatsSnapshot;
  currentUser: User | null;
}

export function SeatSelectorClient({
  session,
  initialSeats,
  currentUser
}: SeatSelectorClientProps) {
  const router = useRouter();
  const { locale, t } = useLocale();
  const setActiveSession = useBookingStore((s) => s.setActiveSession);
  const selectedSeats = useBookingStore((s) => s.selectedSeats);
  const toggleSeat = useBookingStore((s) => s.toggleSeat);
  const removeSeatsByIds = useBookingStore((s) => s.removeSeatsByIds);
  const clearSeats = useBookingStore((s) => s.clearSeats);
  const pushToast = useUiStore((s) => s.pushToast);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data: seatsSnapshot, refetch, isFetching } = useSessionSeatsQuery(session.id, initialSeats);

  useEffect(() => {
    setActiveSession(session.id);
  }, [session.id, setActiveSession]);

  const occupiedSet = useMemo(
    () => new Set(seatsSnapshot?.occupiedSeats ?? session.occupiedSeats ?? []),
    [seatsSnapshot?.occupiedSeats, session.occupiedSeats]
  );

  useEffect(() => {
    const conflicts = selectedSeats
      .filter((s) => occupiedSet.has(s.seatId))
      .map((s) => s.seatId);
    conflicts.length > 0 && removeSeatsByIds(conflicts);
  }, [occupiedSet, selectedSeats, removeSeatsByIds]);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<BookingCheckoutValues>({
    resolver: zodResolver(bookingCheckoutSchema),
    defaultValues: {
      customerName: currentUser?.name ?? '',
      customerEmail: currentUser?.email ?? '',
      customerPhone: currentUser?.phone ?? '+992 '
    }
  });

  const hall = seatsSnapshot?.hall ?? session.hall;
  const rowsList = useMemo(
    () => Array.from({ length: hall?.rows ?? 6 }, (_, i) => i + 1),
    [hall?.rows]
  );
  const seatsList = useMemo(
    () => Array.from({ length: hall?.seatsPerRow ?? 10 }, (_, i) => i + 1),
    [hall?.seatsPerRow]
  );
  const vipRows = hall?.vipRows ?? [];
  const aisles = hall?.aisleAfterSeats ?? [];

  const totalPrice = useMemo(
    () => selectedSeats.reduce((sum, s) => sum + s.price, 0),
    [selectedSeats]
  );

  const movieTitle = session.movie ? localizeMovie(session.movie, locale).title : t.booking.yourOrder;

  const onSubmit = async (values: BookingCheckoutValues) => {
    switch (selectedSeats.length === 0) {
      case true:
        setServerError(t.booking.emptyHint);
        return;
      default:
        break;
    }

    setServerError('');
    setSubmitting(true);
    const res = await createBooking({
      sessionId: session.id,
      seats: selectedSeats.map((s) => ({ row: s.row, seat: s.seat })),
      customerName: values.customerName,
      customerEmail: values.customerEmail,
      customerPhone: values.customerPhone
    });
    setSubmitting(false);

    switch (res.ok) {
      case true:
        clearSeats();
        pushToast('success', t.booking.confirmedBadge);
        router.push(`/booking/confirmation/${res.data!.id}`);
        return;
      default: {
        setServerError(res.error ?? 'Booking error');
        res.conflictingSeats && removeSeatsByIds(res.conflictingSeats);
        await refetch();
      }
    }
  };

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 60 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 22 }}>
        <Link href={`/movies/${session.movieId}`} className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} />
          <span>{t.booking.backToMovie}</span>
        </Link>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          <RefreshCw size={14} />
          <span>{isFetching ? t.booking.refreshing : t.booking.refreshMap}</span>
        </button>
      </div>

      <div className="card-panel" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {session.movie?.posterUrl && (
            <img
              src={session.movie.posterUrl}
              alt={movieTitle}
              style={{ width: 64, height: 92, objectFit: 'cover', borderRadius: 10 }}
            />
          )}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h1 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 22, fontWeight: 800 }}>
                {movieTitle}
              </h1>
              <span className="format-tag">{session.format}</span>
              {session.movie?.ageRating && <span className="age-pill">{session.movie.ageRating}</span>}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, color: 'var(--text-secondary)', fontSize: 13, marginTop: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={14} style={{ color: 'var(--accent-primary)' }} />
                {session.cinema?.name ?? 'KinoLux'} • {hall?.name ?? t.booking.hall}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <CalendarDays size={14} style={{ color: 'var(--accent-gold)' }} />
                {formatFullDate(session.date, locale)}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Clock size={14} style={{ color: 'var(--accent-gold)' }} />
                {session.time}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.booking.standard}</div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>{formatPriceTjs(session.price, locale)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: 'var(--accent-gold)' }}>{t.booking.vipRow}</div>
            <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--accent-gold)' }}>
              {formatPriceTjs(session.vipPrice, locale)}
            </div>
          </div>
        </div>
      </div>

      <div className="booking-layout">
        <div className="hall-stage">
          <div className="screen-container">
            <div className="screen-arc" />
            <span className="screen-label">{t.booking.screen}</span>
          </div>

          <div className="seats-scroll">
            <div className="seat-matrix">
              {rowsList.map((rowNum) => {
                const isVip = vipRows.includes(rowNum);
                return (
                  <div key={rowNum} className="seat-row">
                    <span className="row-number">{rowNum}</span>
                    {seatsList.map((seatNum) => {
                      const seatId = `R${rowNum}-S${seatNum}`;
                      const isOccupied = occupiedSet.has(seatId);
                      const isSelected = selectedSeats.some((s) => s.seatId === seatId);
                      const price = isVip ? session.vipPrice : session.price;
                      const seatClass = isOccupied
                        ? 'seat-btn occupied'
                        : isSelected
                          ? 'seat-btn selected'
                          : isVip
                            ? 'seat-btn vip'
                            : 'seat-btn';

                      return (
                        <div key={seatId} style={{ display: 'inline-flex', alignItems: 'center' }}>
                          <button
                            type="button"
                            disabled={isOccupied}
                            className={seatClass}
                            title={`${t.booking.rowWord} ${rowNum}, ${t.booking.seatWord} ${seatNum} • ${isOccupied ? t.booking.occupied : formatPriceTjs(price, locale)}`}
                            onClick={() =>
                              toggleSeat({
                                seatId,
                                row: rowNum,
                                seat: seatNum,
                                type: isVip ? 'vip' : 'standard',
                                price
                              })
                            }
                          >
                            {isOccupied ? '×' : seatNum}
                          </button>
                          {aisles.includes(seatNum) && <span className="seat-aisle" />}
                        </div>
                      );
                    })}
                    <span className="row-number">{rowNum}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="seat-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: '#23283b', borderColor: '#39415c' }} />
              {t.booking.free} ({formatPriceTjs(session.price, locale)})
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: '#352911', borderColor: 'rgba(245, 197, 24, 0.7)' }} />
              {t.booking.vip} ({formatPriceTjs(session.vipPrice, locale)})
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: '#e50914', borderColor: '#ff6b72' }} />
              {t.booking.selectedByYou}
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: '#141620', borderColor: 'rgba(255,255,255,0.08)' }} />
              {t.booking.occupied}
            </span>
          </div>
        </div>

        <aside className="summary-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 18, fontWeight: 800 }}>
              {t.booking.yourOrder}
            </h2>
            {selectedSeats.length > 0 && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={clearSeats}>
                <Trash2 size={14} />
                <span>{t.booking.clear}</span>
              </button>
            )}
          </div>

          {selectedSeats.length === 0 ? (
            <div style={{ padding: '20px 14px', borderRadius: 12, background: 'var(--bg-elevated)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20 }}>
              {t.booking.emptyHint}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
              {selectedSeats.map((seat) => (
                <div
                  key={seat.seatId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: 13
                  }}
                >
                  <div>
                    <strong>{t.booking.rowWord} {seat.row}, {t.booking.seatWord} {seat.seat}</strong>
                    <span style={{ marginLeft: 8, fontSize: 11, color: seat.type === 'vip' ? 'var(--accent-gold)' : 'var(--text-muted)' }}>
                      {seat.type === 'vip' ? t.booking.vip : t.booking.standard}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <strong>{formatPriceTjs(seat.price, locale)}</strong>
                    <button
                      type="button"
                      onClick={() => toggleSeat(seat)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                      aria-label={seat.seatId}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, marginTop: 4, borderTop: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {t.booking.total} ({selectedSeats.length} {t.booking.ticketsShort})
                </span>
                <span style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--accent-gold)' }}>
                  {formatPriceTjs(totalPrice, locale)}
                </span>
              </div>
            </div>
          )}

          {serverError && <div className="alert-box alert-error">{serverError}</div>}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="customerName">{t.booking.nameLabel}</label>
              <input id="customerName" className="form-input" {...register('customerName')} />
              {errors.customerName && <span className="form-error">{errors.customerName.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="customerEmail">{t.booking.emailLabel}</label>
              <input id="customerEmail" type="email" className="form-input" {...register('customerEmail')} />
              {errors.customerEmail && <span className="form-error">{errors.customerEmail.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="customerPhone">{t.booking.phoneLabel}</label>
              <input id="customerPhone" type="tel" className="form-input" {...register('customerPhone')} />
              {errors.customerPhone && <span className="form-error">{errors.customerPhone.message}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 6 }}
              disabled={submitting ? true : selectedSeats.length === 0}
            >
              {submitting ? (
                <span>{t.booking.submitting}</span>
              ) : (
                <>
                  <CheckCircle2 size={18} />
                  <span>{t.booking.bookNow} • {formatPriceTjs(totalPrice, locale)}</span>
                </>
              )}
            </button>

            {!currentUser && (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12, textAlign: 'center' }}>
                <Link href="/login" style={{ color: 'var(--accent-gold)', textDecoration: 'underline' }}>
                  {t.booking.loginPromptLink}
                </Link>
                {t.booking.loginPromptRest}
              </p>
            )}
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-subtle)', fontSize: 12, color: 'var(--text-muted)' }}>
            <Ticket size={14} style={{ color: 'var(--accent-emerald)', flexShrink: 0 }} />
            <span>{t.booking.instantGuarantee}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
