import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Armchair,
  Building2,
  CalendarClock,
  Film,
  Star,
  Ticket,
  TrendingUp,
  Users
} from 'lucide-react';
import { getCurrentUser } from '@/services/serverAuth';
import { fetchAdminDashboard } from '@/services/cinemaService';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary } from '@/lib/i18n';
import { formatFullDate, formatPriceTjs, getBookingStatusLabel } from '@/lib/format';
import { AdminDashboardCharts } from '@/components/admin/AdminDashboardCharts';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [{ user, token }, locale] = await Promise.all([getCurrentUser(), getServerLocale()]);
  const isAdmin = Boolean(user) && user?.role === 'admin';
  !isAdmin && redirect('/admin/login');

  const t = getDictionary(locale);
  const data = await fetchAdminDashboard(token);

  const cards = [
    { label: t.admin.kpiMovies, value: data.counts.movies, icon: Film, accent: '#e50914', href: '/admin/movies' },
    { label: t.admin.kpiCinemas, value: data.counts.cinemas, icon: Building2, accent: '#f5c518', href: '/admin/cinemas' },
    { label: t.admin.kpiHalls, value: data.counts.halls, icon: Armchair, accent: '#3b82f6', href: '/admin/cinemas' },
    { label: t.admin.kpiSessions, value: data.counts.sessions, icon: CalendarClock, accent: '#a855f7', href: '/admin/sessions' },
    { label: t.admin.kpiBookings, value: data.counts.bookings, icon: Ticket, accent: '#22c55e', href: '/admin/bookings' },
    { label: t.admin.kpiUsers, value: data.counts.users, icon: Users, accent: '#06b6d4', href: '/admin/users' },
    { label: t.admin.kpiTickets, value: data.totalTickets, icon: TrendingUp, accent: '#f97316', href: '/admin/bookings' },
    { label: t.admin.kpiRevenue, value: formatPriceTjs(data.totalRevenue, locale), icon: Star, accent: '#f5c518', href: '/admin/bookings' }
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <span className="badge badge-gold" style={{ marginBottom: 8 }}>{t.admin.badge}</span>
        <h1 className="section-title">{t.admin.overviewTitle}</h1>
        <p className="section-subtitle">{t.admin.overviewSub}</p>
      </div>

      <div className="kpi-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="kpi-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>{card.label}</span>
                <Icon size={18} style={{ color: card.accent }} />
              </div>
              <div className="kpi-value">{card.value}</div>
            </Link>
          );
        })}
      </div>

      <AdminDashboardCharts data={data} locale={locale} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
        <div className="card-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 17, fontWeight: 800 }}>
              {t.admin.popularMovies}
            </h2>
            <Link href="/admin/movies" className="btn btn-ghost btn-sm">{t.admin.allMovies}</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {data.popularMovies.map((movie) => (
              <div key={movie.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, borderRadius: 12, background: 'var(--bg-elevated)' }}>
                <img src={movie.posterUrl} alt={movie.title} style={{ width: 42, height: 60, objectFit: 'cover', borderRadius: 8 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{movie.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {movie.tickets} • ★ {movie.rating.toFixed(1)}
                  </div>
                </div>
                <strong style={{ color: 'var(--accent-gold)', fontSize: 14 }}>
                  {formatPriceTjs(movie.revenue, locale)}
                </strong>
              </div>
            ))}
          </div>
        </div>

        <div className="card-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 17, fontWeight: 800 }}>
              {t.admin.recentBookings}
            </h2>
            <Link href="/admin/bookings" className="btn btn-ghost btn-sm">{t.admin.allOrders}</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.recentBookings.map((booking) => (
              <div key={booking.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, background: 'var(--bg-elevated)' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{booking.movieTitle}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {booking.bookingCode} • {booking.customerName} • {formatFullDate(booking.date, locale)} {booking.time}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontWeight: 800, color: 'var(--accent-gold)', fontSize: 14 }}>{formatPriceTjs(booking.totalPrice, locale)}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{getBookingStatusLabel(booking.status, locale)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
