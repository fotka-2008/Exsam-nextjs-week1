import Link from 'next/link';
import { Armchair, Clock, MapPin, Phone, Ticket } from 'lucide-react';
import { fetchCinemas } from '@/services/cinemaService';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function CinemasPage() {
  const [locale, cinemas] = await Promise.all([getServerLocale(), fetchCinemas()]);
  const t = getDictionary(locale);

  return (
    <div className="container" style={{ paddingTop: 36, paddingBottom: 60 }}>
      <div className="section-header">
        <div>
          <span className="badge badge-red" style={{ marginBottom: 8 }}>{t.cinemasPage.badge}</span>
          <h1 className="section-title">{t.cinemasPage.title}</h1>
          <p className="section-subtitle">{t.cinemasPage.subtitle}</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {cinemas.map((cinema) => (
          <article key={cinema.id} className="card-panel" style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 320px) minmax(0, 1fr)', gap: 26 }}>
            <div style={{ borderRadius: 14, overflow: 'hidden', minHeight: 220, position: 'relative' }}>
              <img src={cinema.imageUrl} alt={cinema.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', top: 12, left: 12 }}>
                <span className="badge badge-red">{cinema.city}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 24, fontWeight: 800 }}>
                  {cinema.name}
                </h2>
                <Link href={`/schedule?cinemaId=${cinema.id}`} className="btn btn-primary btn-sm">
                  <Ticket size={15} />
                  <span>{t.cinemasPage.scheduleBtn}</span>
                </Link>
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{cinema.description}</p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, fontSize: 13, color: '#dce1ee' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={15} style={{ color: 'var(--accent-primary)' }} />
                  {cinema.address}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Phone size={14} style={{ color: 'var(--accent-gold)' }} />
                  {cinema.phone}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={14} style={{ color: 'var(--accent-gold)' }} />
                  {cinema.workingHours}
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {(cinema.amenities ?? []).map((item) => (
                  <span key={item} className="badge badge-glass">{item}</span>
                ))}
              </div>

              {(cinema.halls ?? []).length > 0 && (
                <div style={{ paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 10 }}>
                    {t.cinemasPage.hallsLabel} ({cinema.halls?.length})
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {(cinema.halls ?? []).map((hall) => (
                      <div
                        key={hall.id}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 11,
                          background: 'var(--bg-elevated)',
                          border: '1px solid var(--border-subtle)',
                          fontSize: 13
                        }}
                      >
                        <div style={{ fontWeight: 700, color: '#fff' }}>{hall.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
                          <span>{hall.format}</span>
                          <span>•</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Armchair size={12} />
                            {hall.rows * hall.seatsPerRow} {t.cinemasPage.seatsWord} ({hall.rows} {t.cinemasPage.rowsWord})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
