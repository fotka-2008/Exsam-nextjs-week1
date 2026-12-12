'use client';

import Link from 'next/link';
import { Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useLocale } from '@/components/providers/LocaleProvider';

export function SiteFooter() {
  const { t } = useLocale();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand-logo" style={{ marginBottom: 14 }}>
              <span className="brand-emblem">K</span>
              <span className="brand-text">
                <span className="brand-name">KINOLUX</span>
                <span className="brand-sub">{t.brandSub}</span>
              </span>
            </Link>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 320, marginTop: 12 }}>
              {t.footer.desc}
            </p>
          </div>

          <div>
            <h3 className="footer-title">{t.footer.afishaCol}</h3>
            <div className="footer-links">
              <Link href="/">{t.nav.afisha}</Link>
              <Link href="/schedule">{t.nav.schedule}</Link>
              <Link href="/movies">{t.nav.catalog}</Link>
              <Link href="/popular">{t.nav.popular}</Link>
              <Link href="/new">{t.nav.newReleases}</Link>
            </div>
          </div>

          <div>
            <h3 className="footer-title">{t.footer.viewersCol}</h3>
            <div className="footer-links">
              <Link href="/cinemas">{t.nav.cinemas}</Link>
              <Link href="/profile">{t.nav.profile}</Link>
              <Link href="/profile/bookings">{t.nav.myBookings}</Link>
              <Link href="/login">{t.nav.login}</Link>
              <Link href="/admin/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--accent-gold)' }}>
                <ShieldCheck size={14} />
                <span>{t.footer.adminEntry}</span>
              </Link>
            </div>
          </div>

          <div>
            <h3 className="footer-title">{t.footer.contactsCol}</h3>
            <div className="footer-links">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <MapPin size={16} style={{ flexShrink: 0, marginTop: 3, color: 'var(--accent-primary)' }} />
                <span>г. Душанбе, пр. Исмоила Сомони, 14/2 (Кохи Навруз)</span>
              </div>
              <a href="tel:+992934540000" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={15} style={{ color: 'var(--accent-primary)' }} />
                <span>+992 93 454 00 00</span>
              </a>
              <a href="mailto:support@kinolux.tj" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail size={15} style={{ color: 'var(--accent-primary)' }} />
                <span>support@kinolux.tj</span>
              </a>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={15} style={{ color: 'var(--accent-gold)' }} />
                <span>{t.footer.hours}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} KINOLUX Cinema. {t.footer.rights}</span>
          <span>{t.footer.cities}</span>
        </div>
      </div>
    </footer>
  );
}
