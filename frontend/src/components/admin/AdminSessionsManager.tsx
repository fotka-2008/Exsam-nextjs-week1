'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { createSession, deleteSession, updateSession } from '@/actions/sessions';
import { sessionSchema, type SessionFormValues } from '@/schemas/cinema';
import { useUiStore } from '@/store/useUiStore';
import { formatFullDate, formatPriceTjs, getTodayIso } from '@/lib/format';
import type { Hall, Movie, Session } from '@/types/cinema';

export function AdminSessionsManager({
  initialSessions,
  movies,
  halls
}: {
  initialSessions: Session[];
  movies: Movie[];
  halls: Hall[];
}) {
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);
  const [sessions, setSessions] = useState(initialSessions);
  const [filterMovieId, setFilterMovieId] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Session | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: {
      movieId: movies[0]?.id ?? '',
      hallId: halls[0]?.id ?? '',
      date: getTodayIso(),
      time: '19:00',
      format: '3D',
      price: 55,
      vipPrice: 95,
      language: 'Русский'
    }
  });

  const visibleSessions = useMemo(
    () =>
      sessions
        .filter((s) => (filterMovieId ? s.movieId === filterMovieId : true))
        .filter((s) => (filterDate ? s.date === filterDate : true)),
    [sessions, filterMovieId, filterDate]
  );

  const openModal = (session?: Session) => {
    setEditing(session ?? null);
    reset({
      movieId: session?.movieId ?? movies[0]?.id ?? '',
      hallId: session?.hallId ?? halls[0]?.id ?? '',
      date: session?.date ?? getTodayIso(),
      time: session?.time ?? '19:00',
      format: session?.format ?? '3D',
      price: session?.price ?? 55,
      vipPrice: session?.vipPrice ?? 95,
      language: session?.language ?? 'Русский'
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: SessionFormValues) => {
    const res = editing
      ? await updateSession(editing.id, values)
      : await createSession(values);
    switch (res.ok) {
      case true:
        setSessions((prev) =>
          editing
            ? prev.map((s) => (s.id === editing.id ? res.data! : s))
            : [res.data!, ...prev]
        );
        setModalOpen(false);
        pushToast('success', editing ? 'Сеанс обновлён' : 'Новый сеанс добавлен в расписание');
        router.refresh();
        return;
      default:
        pushToast('error', res.error ?? 'Ошибка сохранения сеанса');
    }
  };

  const handleDelete = async (session: Session) => {
    const res = await deleteSession(session.id);
    switch (res.ok) {
      case true:
        setSessions((prev) => prev.filter((s) => s.id !== session.id));
        pushToast('info', 'Сеанс удалён');
        router.refresh();
        return;
      default:
        pushToast('error', res.error ?? 'Ошибка удаления сеанса');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 22 }}>
        <div>
          <h1 className="section-title">Управление расписанием</h1>
          <p className="section-subtitle">Создавайте сеансы, настраивайте время показа, залы и стоимость билетов</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={17} />
          <span>Создать сеанс</span>
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 230 }}
          value={filterMovieId}
          onChange={(e) => setFilterMovieId(e.target.value)}
        >
          <option value="">Все фильмы</option>
          {movies.map((m) => (
            <option key={m.id} value={m.id}>{m.title}</option>
          ))}
        </select>

        <input
          type="date"
          className="form-input"
          style={{ width: 'auto' }}
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
        />

        {(filterMovieId ? true : Boolean(filterDate)) && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setFilterMovieId('');
              setFilterDate('');
            }}
          >
            Сбросить
          </button>
        )}
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Фильм</th>
              <th>Кинотеатр и зал</th>
              <th>Дата и время</th>
              <th>Формат</th>
              <th>Цена / VIP</th>
              <th>Свободно</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {visibleSessions.slice(0, 60).map((session) => (
              <tr key={session.id}>
                <td style={{ fontWeight: 700, color: '#fff' }}>{session.movie?.title ?? session.movieId}</td>
                <td>
                  <div>{session.cinema?.name ?? ''}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{session.hall?.name ?? session.hallId}</div>
                </td>
                <td>
                  <strong>{session.time}</strong>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatFullDate(session.date)}</div>
                </td>
                <td><span className="format-tag">{session.format}</span></td>
                <td>
                  <span>{formatPriceTjs(session.price)}</span>
                  <span style={{ color: 'var(--accent-gold)', marginLeft: 6 }}>/ {formatPriceTjs(session.vipPrice)}</span>
                </td>
                <td>{session.availableSeatsCount ?? 0} / {session.totalSeats ?? 0}</td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openModal(session)}>
                      <Pencil size={14} />
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(session)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 19, fontWeight: 800 }}>
                {editing ? 'Редактировать сеанс' : 'Новый сеанс'}
              </h2>
              <button type="button" className="icon-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="form-group">
                <label className="form-label">Фильм *</label>
                <select className="form-select" {...register('movieId')}>
                  {movies.map((m) => (
                    <option key={m.id} value={m.id}>{m.title}</option>
                  ))}
                </select>
                {errors.movieId && <span className="form-error">{errors.movieId.message}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Кинозал *</label>
                <select className="form-select" {...register('hallId')}>
                  {halls.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.cinema?.name ?? 'KinoLux'} — {h.name} ({h.format})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Дата *</label>
                  <input type="date" className="form-input" {...register('date')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Время *</label>
                  <input type="time" className="form-input" {...register('time')} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Формат *</label>
                  <select className="form-select" {...register('format')}>
                    <option value="2D">2D</option>
                    <option value="3D">3D</option>
                    <option value="IMAX 3D">IMAX 3D</option>
                    <option value="VIP 2D">VIP 2D</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Язык *</label>
                  <input className="form-input" {...register('language')} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Цена Стандарт (сомони) *</label>
                  <input type="number" className="form-input" {...register('price')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Цена VIP (сомони) *</label>
                  <input type="number" className="form-input" {...register('vipPrice')} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Отмена</button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Сохранение...' : 'Сохранить сеанс'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
