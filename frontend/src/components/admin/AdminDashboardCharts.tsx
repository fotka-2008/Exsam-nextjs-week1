import { formatPriceTjs, formatShortDateLabel } from '@/lib/format';
import { getDictionary, type Locale } from '@/lib/i18n';
import type { AdminDashboardData } from '@/types/cinema';

export function AdminDashboardCharts({
  data,
  locale = 'ru'
}: {
  data: AdminDashboardData;
  locale?: Locale;
}) {
  const t = getDictionary(locale);
  const maxRevenue = Math.max(
    100,
    ...data.dailyStats.map((item) => item.revenue)
  );
  const totalStatuses = Math.max(
    1,
    data.statusStats.confirmed
      + data.statusStats.pending
      + data.statusStats.completed
      + data.statusStats.cancelled
  );

  const statusRows = [
    { label: t.statuses.confirmed, value: data.statusStats.confirmed, color: '#22c55e' },
    { label: t.statuses.pending, value: data.statusStats.pending, color: '#f5c518' },
    { label: t.statuses.completed, value: data.statusStats.completed, color: '#3b82f6' },
    { label: t.statuses.cancelled, value: data.statusStats.cancelled, color: '#e50914' }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, marginBottom: 24 }}>
      <div className="card-panel">
        <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 17, fontWeight: 800, marginBottom: 4 }}>
          {t.admin.revenueChartTitle}
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 22 }}>
          {t.admin.revenueChartSub}
        </p>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 190, paddingTop: 12 }}>
          {data.dailyStats.map((day) => {
            const pct = Math.max(8, Math.round((day.revenue / maxRevenue) * 100));
            const label = formatShortDateLabel(day.date, locale);
            return (
              <div
                key={day.date}
                style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, height: '100%', justifyContent: 'flex-end' }}
              >
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-gold)', whiteSpace: 'nowrap' }}>
                  {day.revenue > 0 ? formatPriceTjs(day.revenue, locale) : '0'}
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 48,
                    height: `${pct}%`,
                    borderRadius: '10px 10px 4px 4px',
                    background: day.revenue > 0
                      ? 'linear-gradient(180deg, #ff2a38 0%, #b10610 100%)'
                      : 'rgba(255,255,255,0.08)',
                    transition: 'height 0.35s ease'
                  }}
                  title={`${day.date}: ${day.tickets} • ${formatPriceTjs(day.revenue, locale)}`}
                />
                <div style={{ textAlign: 'center', lineHeight: 1.2 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#fff' }}>{label.top}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{label.bottom}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card-panel">
        <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 17, fontWeight: 800, marginBottom: 4 }}>
          {t.admin.statusChartTitle}
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 22 }}>
          {t.admin.statusChartSub} ({data.counts.bookings})
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {statusRows.map((row) => {
            const pct = Math.round((row.value / totalStatuses) * 100);
            return (
              <div key={row.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{row.label}</span>
                  <span style={{ fontWeight: 800 }}>
                    {row.value} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>({pct}%)</span>
                  </span>
                </div>
                <div style={{ height: 10, borderRadius: 99, background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: row.color
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
