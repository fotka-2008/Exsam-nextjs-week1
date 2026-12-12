'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';
import { registerUser } from '@/actions/auth';
import { registerSchema, type RegisterFormValues } from '@/schemas/auth';
import { useUiStore } from '@/store/useUiStore';
import { useLocale } from '@/components/providers/LocaleProvider';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';

export function RegisterForm() {
  const router = useRouter();
  const { t } = useLocale();
  const pushToast = useUiStore((s) => s.pushToast);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '+992 ',
      password: '',
      confirmPassword: ''
    }
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError('');
    const result = await registerUser(values);
    switch (result.ok) {
      case true:
        pushToast('success', t.auth.registerTitle);
        router.push('/profile');
        router.refresh();
        return;
      default:
        setServerError(result.error ?? 'Error');
    }
  };

  return (
    <div className="auth-card">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <LanguageSwitcher />
      </div>

      <div style={{ textAlign: 'center', marginBottom: 22 }}>
        <Link href="/" className="brand-logo" style={{ justifyContent: 'center', marginBottom: 14 }}>
          <span className="brand-emblem">K</span>
          <span className="brand-text" style={{ textAlign: 'left' }}>
            <span className="brand-name">KINOLUX</span>
            <span className="brand-sub">{t.brandSub}</span>
          </span>
        </Link>
        <h1 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 24, fontWeight: 800 }}>
          {t.auth.registerTitle}
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 6 }}>
          {t.auth.registerSub}
        </p>
      </div>

      {serverError && <div className="alert-box alert-error">{serverError}</div>}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="name">{t.auth.name}</label>
          <input id="name" className="form-input" {...register('name')} />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-email">{t.auth.email}</label>
          <input id="reg-email" type="email" className="form-input" placeholder="you@example.com" {...register('email')} />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="phone">{t.auth.phone}</label>
          <input id="phone" type="tel" className="form-input" placeholder="+992 90 123 45 67" {...register('phone')} />
          {errors.phone && <span className="form-error">{errors.phone.message}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-password">{t.auth.password}</label>
          <input id="reg-password" type="password" className="form-input" placeholder="••••••••" {...register('password')} />
          {errors.password && <span className="form-error">{errors.password.message}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="confirmPassword">{t.auth.confirmPassword}</label>
          <input id="confirmPassword" type="password" className="form-input" placeholder="••••••••" {...register('confirmPassword')} />
          {errors.confirmPassword && <span className="form-error">{errors.confirmPassword.message}</span>}
        </div>

        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }} disabled={isSubmitting}>
          <UserPlus size={18} />
          <span>{isSubmitting ? t.auth.creatingAccount : t.auth.registerBtn}</span>
        </button>
      </form>

      <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-subtle)', textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
        {t.auth.haveAccount}{' '}
        <Link href="/login" style={{ color: '#fff', fontWeight: 700, textDecoration: 'underline' }}>
          {t.auth.loginLink}
        </Link>
      </div>
    </div>
  );
}
