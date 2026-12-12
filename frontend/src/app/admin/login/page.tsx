import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/services/serverAuth';
import { LoginForm } from '@/components/auth/LoginForm';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const { user } = await getCurrentUser();
  user?.role === 'admin' && redirect('/admin');

  return (
    <div className="auth-shell">
      <LoginForm isAdmin={true} />
    </div>
  );
}
