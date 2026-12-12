import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/services/serverAuth';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const dynamic = 'force-dynamic';

export default async function RegisterPage() {
  const { user } = await getCurrentUser();
  user && redirect('/profile');

  return <RegisterForm />;
}
