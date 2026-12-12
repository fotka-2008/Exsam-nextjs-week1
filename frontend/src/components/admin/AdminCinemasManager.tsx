'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Armchair, Building2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { createCinema, deleteCinema, updateCinema } from '@/actions/cinemas';
import { createHall, deleteHall, updateHall } from '@/actions/halls';
import { cinemaSchema, hallSchema, type CinemaFormValues, type HallFormValues } from '@/schemas/cinema';
import { useUiStore } from '@/store/useUiStore';
import type { Cinema, Hall } from '@/types/cinema';

export function AdminCinemasManager({
  initialCinemas,
  initialHalls
}: {
  initialCinemas: Cinema[];
  initialHalls: Hall[];
}) {
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);
  const [cinemas, setCinemas] = useState(initialCinemas);
  const [halls, setHalls] = useState(initialHalls);
  const [cinemaModalOpen, setCinemaModalOpen] = useState(false);
  const [editingCinema, setEditingCinema] = useState<Cinema | null>(null);
  const [hallModalOpen, setHallModalOpen] = useState(false);
  const [editingHall, setEditingHall] = useState<Hall | null>(null);

  const cinemaForm = useForm<CinemaFormValues>({
    resolver: zodResolver(cinemaSchema),
    defaultValues: {
      name: '',
      city: 'Душанбе',
      address: '',
      phone: '+992 93 454 00 00',
      workingHours: '09:00 — 01:00',
      description: '',
      amenitiesText: '3D, Dolby Atmos, Кинобар',
      imageUrl: '/posters/dune-echo.jpg'
    }
  });

  const hallForm = useForm<HallFormValues>({
    resolver: zodResolver(hallSchema),
    defaultValues: {
      cinemaId: initialCinemas[0]?.id ?? '',
      name: '',
      format: '3D / Dolby',
      rows: 7,
      seatsPerRow: 10,
      vipRowsText: '7',
      aisleAfterSeatsText: '5'
    }
  });

  const rawRows = Number(hallForm.watch('rows'));
  const rawCols = Number(hallForm.watch('seatsPerRow'));
  const previewRows = Number.isFinite(rawRows) ? rawRows : 0;
  const previewCols = Number.isFinite(rawCols) ? rawCols : 0;

  const openCinemaModal = (cinema?: Cinema) => {
    setEditingCinema(cinema ?? null);
    cinemaForm.reset({
      name: cinema?.name ?? '',
      city: cinema?.city ?? 'Душанбе',
      address: cinema?.address ?? '',
      phone: cinema?.phone ?? '+992 93 454 00 00',
      workingHours: cinema?.workingHours ?? '09:00 — 01:00',
      description: cinema?.description ?? '',
      amenitiesText: cinema ? cinema.amenities.join(', ') : '3D, Dolby Atmos, Кинобар',
      imageUrl: cinema?.imageUrl ?? '/posters/dune-echo.jpg'
    });
    setCinemaModalOpen(true);
  };

  const openHallModal = (hall?: Hall, defaultCinemaId?: string) => {
    setEditingHall(hall ?? null);
    hallForm.reset({
      cinemaId: hall?.cinemaId ?? defaultCinemaId ?? cinemas[0]?.id ?? '',
      name: hall?.name ?? '',
      format: hall?.format ?? '3D / Dolby Atmos',
      rows: hall?.rows ?? 7,
      seatsPerRow: hall?.seatsPerRow ?? 10,
      vipRowsText: hall ? hall.vipRows.join(', ') : '7',
      aisleAfterSeatsText: hall ? hall.aisleAfterSeats.join(', ') : '5'
    });
    setHallModalOpen(true);
  };

  const onSaveCinema = async (values: CinemaFormValues) => {
    const res = editingCinema
      ? await updateCinema(editingCinema.id, values)
      : await createCinema(values);
    switch (res.ok) {
      case true:
        setCinemas((prev) =>
          editingCinema
            ? prev.map((c) => (c.id === editingCinema.id ? { ...c, ...res.data! } : c))
            : [...prev, res.data!]
        );
        setCinemaModalOpen(false);
        pushToast('success', editingCinema ? 'Кинотеатр обновлён' : 'Кинотеатр добавлен');
        router.refresh();
        return;
      default:
        pushToast('error', res.error ?? 'Ошибка сохранения кинотеатра');
    }
  };

  const onDeleteCinema = async (cinema: Cinema) => {
    const res = await deleteCinema(cinema.id);
    switch (res.ok) {
      case true:
        setCinemas((prev) => prev.filter((c) => c.id !== cinema.id));
        setHalls((prev) => prev.filter((h) => h.cinemaId !== cinema.id));
        pushToast('info', `Кинотеатр «${cinema.name}» удалён`);
        router.refresh();
        return;
      default:
        pushToast('error', res.error ?? 'Ошибка удаления');
    }
  };

  const onSaveHall = async (values: HallFormValues) => {
    const res = editingHall
      ? await updateHall(editingHall.id, values)
      : await createHall(values);
    switch (res.ok) {
      case true:
        setHalls((prev) =>
          editingHall
            ? prev.map((h) => (h.id === editingHall.id ? res.data! : h))
            : [...prev, res.data!]
        );
        setHallModalOpen(false);
        pushToast('success', editingHall ? 'Зал обновлён' : 'Зал добавлен');
        router.refresh();
        return;
      default:
        pushToast('error', res.error ?? 'Ошибка сохранения зала');
    }
  };

  const onDeleteHall = async (hall: Hall) => {
    const res = await deleteHall(hall.id);
    switch (res.ok) {
      case true:
        setHalls((prev) => prev.filter((h) => h.id !== hall.id));
        pushToast('info', `Зал «${hall.name}» удалён`);
        router.refresh();
        return;
      default:
        pushToast('error', res.error ?? 'Ошибка удаления зала');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
        <div>
          <h1 className="section-title">Кинотеатры и залы</h1>
          <p className="section-subtitle">Управляйте площадками, количеством рядов, VIP-зонами и вместимостью залов</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={() => openHallModal()}>
            <Armchair size={16} />
            <span>Добавить зал</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={() => openCinemaModal()}>
            <Plus size={16} />
            <span>Добавить кинотеатр</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {cinemas.map((cinema) => {
          const cinemaHalls = halls.filter((h) => h.cinemaId === cinema.id);
          return (
            <div key={cinema.id} className="card-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <Building2 size={18} style={{ color: 'var(--accent-primary)' }} />
                    <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 19, fontWeight: 800 }}>
                      {cinema.name}
                    </h2>
                    <span className="badge badge-glass">{cinema.city}</span>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {cinema.address} • {cinema.phone} • {cinema.workingHours}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openHallModal(undefined, cinema.id)}>
                    <Plus size={14} />
                    <span>Зал</span>
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => openCinemaModal(cinema)}>
                    <Pencil size={14} />
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => onDeleteCinema(cinema)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {cinemaHalls.length === 0 ? (
                <div style={{ padding: 14, borderRadius: 10, background: 'var(--bg-elevated)', fontSize: 13, color: 'var(--text-muted)' }}>
                  В этом кинотеатре пока нет залов. Добавьте первый зал.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
                  {cinemaHalls.map((hall) => (
                    <div
                      key={hall.id}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 10
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{hall.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--accent-gold)', marginTop: 2 }}>{hall.format}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
                          {hall.rows} рядов × {hall.seatsPerRow} мест = <strong>{hall.rows * hall.seatsPerRow}</strong> мест
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                          VIP ряды: {hall.vipRows.length > 0 ? hall.vipRows.join(', ') : 'нет'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => openHallModal(hall)}>
                          <Pencil size={13} />
                        </button>
                        <button type="button" className="icon-btn" style={{ width: 32, height: 32, color: '#ff6b72' }} onClick={() => onDeleteHall(hall)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {cinemaModalOpen && (
        <div className="modal-backdrop" onClick={() => setCinemaModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 19, fontWeight: 800 }}>
                {editingCinema ? 'Редактировать кинотеатр' : 'Новый кинотеатр'}
              </h2>
              <button type="button" className="icon-btn" onClick={() => setCinemaModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={cinemaForm.handleSubmit(onSaveCinema)} noValidate>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Название *</label>
                  <input className="form-input" {...cinemaForm.register('name')} />
                  {cinemaForm.formState.errors.name && <span className="form-error">{cinemaForm.formState.errors.name.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Город *</label>
                  <input className="form-input" {...cinemaForm.register('city')} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Адрес *</label>
                <input className="form-input" {...cinemaForm.register('address')} />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Телефон *</label>
                  <input className="form-input" {...cinemaForm.register('phone')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Часы работы *</label>
                  <input className="form-input" {...cinemaForm.register('workingHours')} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Удобства (через запятую)</label>
                <input className="form-input" {...cinemaForm.register('amenitiesText')} />
              </div>

              <div className="form-group">
                <label className="form-label">Описание *</label>
                <textarea className="form-textarea" {...cinemaForm.register('description')} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setCinemaModalOpen(false)}>Отмена</button>
                <button type="submit" className="btn btn-primary" disabled={cinemaForm.formState.isSubmitting}>
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {hallModalOpen && (
        <div className="modal-backdrop" onClick={() => setHallModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 19, fontWeight: 800 }}>
                {editingHall ? 'Редактировать зал' : 'Новый кинозал'}
              </h2>
              <button type="button" className="icon-btn" onClick={() => setHallModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={hallForm.handleSubmit(onSaveHall)} noValidate>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Кинотеатр *</label>
                  <select className="form-select" {...hallForm.register('cinemaId')}>
                    {cinemas.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Название зала *</label>
                  <input className="form-input" placeholder="Зал 3 — Dolby Atmos" {...hallForm.register('name')} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Формат *</label>
                  <input className="form-input" {...hallForm.register('format')} />
                </div>
                <div className="form-group">
                  <label className="form-label">VIP ряды (номера через запятую)</label>
                  <input className="form-input" placeholder="7, 8" {...hallForm.register('vipRowsText')} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Рядов (2–20) *</label>
                  <input type="number" className="form-input" {...hallForm.register('rows')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Мест в ряду (4–24) *</label>
                  <input type="number" className="form-input" {...hallForm.register('seatsPerRow')} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Проходы после мест (например: 3, 9)</label>
                <input className="form-input" {...hallForm.register('aisleAfterSeatsText')} />
              </div>

              <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-elevated)', marginBottom: 18, fontSize: 13, color: 'var(--text-secondary)' }}>
                Вместимость схемы: <strong style={{ color: 'var(--accent-gold)' }}>{previewRows * previewCols} мест</strong> ({previewRows} × {previewCols})
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setHallModalOpen(false)}>Отмена</button>
                <button type="submit" className="btn btn-primary" disabled={hallForm.formState.isSubmitting}>
                  Сохранить зал
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
