import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/services/serverAuth';
import { LoginForm } from '@/components/auth/LoginForm';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const { user } = await getCurrentUser();
  user && redirect(user.role === 'admin' ? '/admin' : '/profile');

  return <LoginForm isAdmin={false} />;
}
