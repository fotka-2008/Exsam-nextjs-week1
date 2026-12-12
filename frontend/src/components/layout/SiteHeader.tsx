'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Film,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Ticket,
  User as UserIcon,
  X
} from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';
import { useLocale } from '@/components/providers/LocaleProvider';
import { LanguageSwitcher } from './LanguageSwitcher';
import { logoutUser } from '@/actions/auth';
import type { User } from '@/types/cinema';

export function SiteHeader({ user }: { user: User | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLocale();
  const mobileMenuOpen = useUiStore((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useUiStore((s) => s.setMobileMenuOpen);
  const setSearchModalOpen = useUiStore((s) => s.setSearchModalOpen);
  const pushToast = useUiStore((s) => s.pushToast);

  const navItems = [
    { href: '/', label: t.nav.afisha },
    { href: '/schedule', label: t.nav.schedule },
    { href: '/movies', label: t.nav.catalog },
    { href: '/popular', label: t.nav.popular },
    { href: '/new', label: t.nav.newReleases },
    { href: '/cinemas', label: t.nav.cinemas }
  ];

  const handleLogout = async () => {
    await logoutUser();
    setMobileMenuOpen(false);
    pushToast('info', t.nav.logout);
    router.push('/');
    router.refresh();
  };

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand-logo" onClick={() => setMobileMenuOpen(false)}>
            <span className="brand-emblem">K</span>
            <span className="brand-text">
              <span className="brand-name">KINOLUX</span>
              <span className="brand-sub">{t.brandSub}</span>
            </span>
          </Link>

          <nav className="header-nav" aria-label="Main navigation">
            {navItems.map((item) => {
              const isActive = item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={isActive ? 'nav-link active' : 'nav-link'}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <LanguageSwitcher />

            <button
              type="button"
              className="icon-btn"
              aria-label={t.nav.searchTitle}
              onClick={() => setSearchModalOpen(true)}
            >
              <Search size={18} />
            </button>

            {user?.role === 'admin' && (
              <Link href="/admin" className="btn btn-gold btn-sm">
                <ShieldCheck size={15} />
                <span>{t.nav.admin}</span>
              </Link>
            )}

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Link href="/profile" className="btn btn-secondary btn-sm">
                  <UserIcon size={15} />
                  <span>{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={t.nav.logout}
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <Link href="/login" className="btn btn-primary btn-sm">
                <UserIcon size={15} />
                <span>{t.nav.login}</span>
              </Link>
            )}

            <button
              type="button"
              className="icon-btn mobile-menu-trigger"
              aria-label="Menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="mobile-drawer">
          <div style={{ marginBottom: 8 }}>
            <LanguageSwitcher />
          </div>

          {navItems.map((item) => {
            const isActive = item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={isActive ? 'nav-link active' : 'nav-link'}
                style={{ fontSize: 17, padding: '12px 16px' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 16, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Link
              href="/schedule"
              className="btn btn-primary"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Ticket size={16} />
              <span>{t.nav.buyTicket}</span>
            </Link>

            {user ? (
              <>
                <Link
                  href="/profile"
                  className="btn btn-secondary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <UserIcon size={16} />
                  <span>{t.nav.profile} ({user.name})</span>
                </Link>
                <Link
                  href="/profile/bookings"
                  className="btn btn-ghost"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Film size={16} />
                  <span>{t.nav.myBookings}</span>
                </Link>
                {user.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="btn btn-gold"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <ShieldCheck size={16} />
                    <span>{t.nav.adminPanel}</span>
                  </Link>
                )}
                <button type="button" className="btn btn-danger" onClick={handleLogout}>
                  <LogOut size={16} />
                  <span>{t.nav.logout}</span>
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: 10 }}>
                <Link
                  href="/login"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/register"
                  className="btn btn-ghost"
                  style={{ flex: 1 }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t.nav.register}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
