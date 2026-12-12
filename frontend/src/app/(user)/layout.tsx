import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { ShieldCheck, Ticket, User as UserIcon } from 'lucide-react';
import { getCurrentUser } from '@/services/serverAuth';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary } from '@/lib/i18n';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';

export const dynamic = 'force-dynamic';

export default async function UserCabinetLayout({ children }: { children: ReactNode }) {
  const [{ user }, locale] = await Promise.all([getCurrentUser(), getServerLocale()]);
  !user && redirect('/login');
  const t = getDictionary(locale);

  return (
    <div className="page-shell">
      <SiteHeader user={user} />
      <main className="page-main">
        <div className="container" style={{ paddingTop: 36, paddingBottom: 64 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 26 }}>
            <div>
              <span className="badge badge-glass" style={{ marginBottom: 8 }}>{t.profile.badge}</span>
              <h1 className="section-title">{user!.name}</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{user!.email}</p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/profile" className="btn btn-secondary btn-sm">
                <UserIcon size={15} />
                <span>{t.profile.profileTab}</span>
              </Link>
              <Link href="/profile/bookings" className="btn btn-primary btn-sm">
                <Ticket size={15} />
                <span>{t.profile.bookingsTab}</span>
              </Link>
              {user!.role === 'admin' && (
                <Link href="/admin" className="btn btn-gold btn-sm">
                  <ShieldCheck size={15} />
                  <span>{t.nav.adminPanel}</span>
                </Link>
              )}
            </div>
          </div>
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
