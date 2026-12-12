'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, Search, X } from 'lucide-react';
import { updateBookingStatus } from '@/actions/bookings';
import { useUiStore } from '@/store/useUiStore';
import { formatFullDate, formatPriceTjs, getBookingStatusLabel } from '@/lib/format';
import type { Booking, BookingStatus } from '@/types/cinema';

export function AdminBookingsManager({ initialBookings }: { initialBookings: Booking[] }) {
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);
  const [bookings, setBookings] = useState(initialBookings);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings
      .filter((b) => (statusFilter ? b.status === statusFilter : true))
      .filter((b) => (!q
        ? true
        : [
            b.bookingCode.toLowerCase().includes(q),
            b.customerName.toLowerCase().includes(q),
            b.customerEmail.toLowerCase().includes(q),
            String(b.movie?.title ?? '').toLowerCase().includes(q)
          ].some(Boolean)));
  }, [bookings, search, statusFilter]);

  const handleStatusChange = async (bookingId: string, status: BookingStatus) => {
    const res = await updateBookingStatus(bookingId, status);
    switch (res.ok) {
      case true:
        setBookings((prev) => prev.map((b) => (b.id === bookingId ? res.data! : b)));
        selectedBooking?.id === bookingId && setSelectedBooking(res.data!);
        pushToast('success', `Статус заказа обновлён: ${getBookingStatusLabel(status)}`);
        router.refresh();
        return;
      default:
        pushToast('error', res.error ?? 'Ошибка смены статуса');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h1 className="section-title">Управление бронированиями</h1>
        <p className="section-subtitle">Поиск по коду заказа, клиенту или фильму, просмотр мест и управление статусами</p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 420 }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="form-input"
            style={{ paddingLeft: 40 }}
            placeholder="Код билета, имя, email или фильм..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 180 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">Все статусы</option>
          <option value="confirmed">Подтверждено</option>
          <option value="pending">Ожидает</option>
          <option value="completed">Завершено</option>
          <option value="cancelled">Отменено</option>
        </select>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Код</th>
              <th>Клиент</th>
              <th>Фильм и сеанс</th>
              <th>Места</th>
              <th>Сумма</th>
              <th>Статус</th>
              <th>Детали</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((booking) => (
              <tr key={booking.id}>
                <td style={{ fontWeight: 800, color: 'var(--accent-gold)' }}>{booking.bookingCode}</td>
                <td>
                  <div style={{ fontWeight: 700, color: '#fff' }}>{booking.customerName}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{booking.customerEmail}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{booking.movie?.title ?? booking.movieId}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {formatFullDate(booking.date)} • {booking.time} • {booking.cinema?.name ?? ''}
                  </div>
                </td>
                <td>{booking.seats.map((s) => `Р${s.row}-М${s.seat}`).join(', ')}</td>
                <td style={{ fontWeight: 800 }}>{formatPriceTjs(booking.totalPrice)}</td>
                <td>
                  <select
                    aria-label={`Статус заказа ${booking.bookingCode}`}
                    className="form-select"
                    style={{ width: 'auto', padding: '6px 10px', fontSize: 12 }}
                    value={booking.status}
                    onChange={(e) => handleStatusChange(booking.id, e.target.value as BookingStatus)}
                  >
                    <option value="confirmed">Подтверждено</option>
                    <option value="pending">Ожидает</option>
                    <option value="completed">Завершено</option>
                    <option value="cancelled">Отменено</option>
                  </select>
                </td>
                <td>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedBooking(booking)}>
                    <Eye size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedBooking && (
        <div className="modal-backdrop" onClick={() => setSelectedBooking(null)}>
          <div className="modal-card" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 19, fontWeight: 800 }}>
                Заказ {selectedBooking.bookingCode}
              </h2>
              <button type="button" className="icon-btn" onClick={() => setSelectedBooking(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
              <div><strong>Клиент:</strong> {selectedBooking.customerName} ({selectedBooking.customerEmail}, {selectedBooking.customerPhone})</div>
              <div><strong>Фильм:</strong> {selectedBooking.movie?.title ?? selectedBooking.movieId}</div>
              <div><strong>Кинотеатр и зал:</strong> {selectedBooking.cinema?.name ?? ''} — {selectedBooking.hall?.name ?? ''}</div>
              <div><strong>Дата и время:</strong> {formatFullDate(selectedBooking.date)} в {selectedBooking.time}</div>
              <div><strong>Статус:</strong> {getBookingStatusLabel(selectedBooking.status)}</div>
              <div>
                <strong>Выбранные места:</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {selectedBooking.seats.map((seat) => (
                    <span key={seat.seatId} className={seat.type === 'vip' ? 'badge badge-gold' : 'badge badge-glass'}>
                      Ряд {seat.row}, Место {seat.seat} ({formatPriceTjs(seat.price)})
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ paddingTop: 12, borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', fontSize: 18 }}>
                <span>Итоговая стоимость:</span>
                <strong style={{ color: 'var(--accent-gold)' }}>{formatPriceTjs(selectedBooking.totalPrice)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
