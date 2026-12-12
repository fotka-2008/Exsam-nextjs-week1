'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  CalendarClock,
  ExternalLink,
  Film,
  LayoutDashboard,
  LogOut,
  Ticket,
  Users
} from 'lucide-react';
import { logoutUser } from '@/actions/auth';
import { useUiStore } from '@/store/useUiStore';
import { useLocale } from '@/components/providers/LocaleProvider';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import type { User } from '@/types/cinema';

export function AdminSidebar({ user }: { user: User }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLocale();
  const pushToast = useUiStore((s) => s.pushToast);

  const adminLinks = [
    { href: '/admin', label: t.admin.dashboard, icon: LayoutDashboard, exact: true },
    { href: '/admin/movies', label: t.admin.movies, icon: Film, exact: false },
    { href: '/admin/cinemas', label: t.admin.cinemasHalls, icon: Building2, exact: false },
    { href: '/admin/sessions', label: t.admin.sessions, icon: CalendarClock, exact: false },
    { href: '/admin/bookings', label: t.admin.bookings, icon: Ticket, exact: false },
    { href: '/admin/users', label: t.admin.users, icon: Users, exact: false }
  ];

  const handleLogout = async () => {
    await logoutUser();
    pushToast('info', t.nav.logout);
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <aside className="admin-sidebar">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Link href="/admin" className="brand-logo">
          <span className="brand-emblem">K</span>
          <span className="brand-text">
            <span className="brand-name">KINOLUX</span>
            <span className="brand-sub">{t.admin.consoleSub}</span>
          </span>
        </Link>
        <LanguageSwitcher />
      </div>

      <nav className="admin-nav" aria-label="Admin navigation">
        {adminLinks.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={isActive ? 'admin-nav-link active' : 'admin-nav-link'}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', padding: '0 6px' }}>
          <div style={{ fontWeight: 700, color: '#fff' }}>{user.name}</div>
          <div>{user.email}</div>
        </div>
        <Link href="/" className="btn btn-secondary btn-sm">
          <ExternalLink size={14} />
          <span>{t.admin.toSite}</span>
        </Link>
        <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
          <LogOut size={14} />
          <span>{t.nav.logout}</span>
        </button>
      </div>
    </aside>
  );
}
