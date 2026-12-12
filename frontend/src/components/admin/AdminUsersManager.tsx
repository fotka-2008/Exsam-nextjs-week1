'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Ban, CheckCircle, Eye, Search, ShieldCheck, X } from 'lucide-react';
import { updateUserStatus } from '@/actions/users';
import { useUiStore } from '@/store/useUiStore';
import { formatFullDate, formatPriceTjs, getBookingStatusLabel } from '@/lib/format';
import type { AdminUserRecord } from '@/types/cinema';

export function AdminUsersManager({
  initialUsers,
  currentAdminId
}: {
  initialUsers: AdminUserRecord[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return !q
      ? users
      : users.filter((u) =>
          [
            u.name.toLowerCase().includes(q),
            u.email.toLowerCase().includes(q),
            String(u.phone ?? '').toLowerCase().includes(q)
          ].some(Boolean)
        );
  }, [users, search]);

  const handleToggleStatus = async (target: AdminUserRecord) => {
    const nextStatus = target.status === 'active' ? 'blocked' : 'active';
    const res = await updateUserStatus(target.id, nextStatus);
    switch (res.ok) {
      case true:
        setUsers((prev) => prev.map((u) => (u.id === target.id ? { ...u, status: nextStatus } : u)));
        pushToast('success', nextStatus === 'active' ? 'Аккаунт разблокирован' : 'Аккаунт заблокирован');
        router.refresh();
        return;
      default:
        pushToast('error', res.error ?? 'Не удалось обновить статус пользователя');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h1 className="section-title">Пользователи</h1>
        <p className="section-subtitle">Список зарегистрированных зрителей, история заказов и управление доступом</p>
      </div>

      <div style={{ position: 'relative', maxWidth: 420, marginBottom: 18 }}>
        <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          className="form-input"
          style={{ paddingLeft: 40 }}
          placeholder="Имя, email или телефон..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Пользователь</th>
              <th>Телефон</th>
              <th>Роль</th>
              <th>Заказов</th>
              <th>Потрачено</th>
              <th>Статус</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td>
                  <div style={{ fontWeight: 700, color: '#fff' }}>{item.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.email}</div>
                </td>
                <td>{item.phone ? item.phone : '—'}</td>
                <td>
                  {item.role === 'admin' ? (
                    <span className="badge badge-gold">
                      <ShieldCheck size={12} />
                      Admin
                    </span>
                  ) : (
                    <span className="badge badge-muted">User</span>
                  )}
                </td>
                <td>{item.bookingsCount}</td>
                <td style={{ fontWeight: 700 }}>{formatPriceTjs(item.totalSpent)}</td>
                <td>
                  <span className={item.status === 'active' ? 'badge badge-green' : 'badge badge-red'}>
                    {item.status === 'active' ? 'Активен' : 'Заблокирован'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedUser(item)}>
                      <Eye size={14} />
                    </button>
                    {item.id !== currentAdminId && (
                      <button
                        type="button"
                        className={item.status === 'active' ? 'btn btn-danger btn-sm' : 'btn btn-secondary btn-sm'}
                        onClick={() => handleToggleStatus(item)}
                      >
                        {item.status === 'active' ? <Ban size={14} /> : <CheckCircle size={14} />}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedUser && (
        <div className="modal-backdrop" onClick={() => setSelectedUser(null)}>
          <div className="modal-card" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 19, fontWeight: 800 }}>
                  {selectedUser.name}
                </h2>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{selectedUser.email}</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setSelectedUser(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
              Всего заказов: <strong style={{ color: '#fff' }}>{selectedUser.bookingsCount}</strong> • Потрачено:{' '}
              <strong style={{ color: 'var(--accent-gold)' }}>{formatPriceTjs(selectedUser.totalSpent)}</strong>
            </div>

            {selectedUser.bookings.length === 0 ? (
              <div style={{ padding: 20, borderRadius: 12, background: 'var(--bg-elevated)', textAlign: 'center', color: 'var(--text-muted)' }}>
                У пользователя пока нет бронирований
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {selectedUser.bookings.map((b) => (
                  <div
                    key={b.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: 'var(--bg-elevated)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{b.movieTitle}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {b.bookingCode} • {formatFullDate(b.date)} {b.time} • {b.seatsCount} мест
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, color: 'var(--accent-gold)' }}>{formatPriceTjs(b.totalPrice)}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{getBookingStatusLabel(b.status)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
