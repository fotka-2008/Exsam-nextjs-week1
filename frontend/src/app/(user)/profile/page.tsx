import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, Ticket } from 'lucide-react';
import { getCurrentUser } from '@/services/serverAuth';
import { fetchMyBookings } from '@/services/cinemaService';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary } from '@/lib/i18n';
import { formatPriceTjs } from '@/lib/format';
import { ProfileForm } from '@/components/booking/ProfileForm';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const [{ user, token }, locale] = await Promise.all([getCurrentUser(), getServerLocale()]);
  !user && redirect('/login');
  const t = getDictionary(locale);

  const bookings = await fetchMyBookings(token);
  const activeBookings = bookings.filter((b) => b.status !== 'cancelled');
  const totalTickets = activeBookings.reduce((sum, b) => sum + b.seats.length, 0);
  const totalSpent = activeBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', marginBottom: 0 }}>
        <div className="kpi-card">
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{t.profile.totalOrders}</span>
          <span className="kpi-value">{bookings.length}</span>
        </div>
        <div className="kpi-card">
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{t.profile.ticketsBought}</span>
          <span className="kpi-value" style={{ color: 'var(--accent-primary)' }}>{totalTickets}</span>
        </div>
        <div className="kpi-card">
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{t.profile.totalSpent}</span>
          <span className="kpi-value" style={{ color: 'var(--accent-gold)' }}>{formatPriceTjs(totalSpent, locale)}</span>
        </div>
      </div>

      <ProfileForm user={user!} />

      <div className="card-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 46, height: 46, borderRadius: 12, background: 'rgba(229, 9, 20, 0.16)', color: 'var(--accent-primary)', display: 'grid', placeItems: 'center' }}>
            <Ticket size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 800 }}>{t.profile.myTicketsTitle}</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{t.profile.myTicketsSub}</p>
          </div>
        </div>
        <Link href="/profile/bookings" className="btn btn-primary btn-sm">
          <span>{t.profile.openHistory} ({bookings.length})</span>
          <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
