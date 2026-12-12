import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { getCurrentUser } from '@/services/serverAuth';

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const { user } = await getCurrentUser();

  return (
    <div className="page-shell">
      <SiteHeader user={user} />
      <main className="page-main">{children}</main>
      <SiteFooter />
    </div>
  );
}
