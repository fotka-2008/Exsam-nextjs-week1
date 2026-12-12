'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LogIn, ShieldCheck } from 'lucide-react';
import { loginAdmin, loginUser } from '@/actions/auth';
import { loginSchema, type LoginFormValues } from '@/schemas/auth';
import { useUiStore } from '@/store/useUiStore';
import { useLocale } from '@/components/providers/LocaleProvider';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';

export function LoginForm({ isAdmin = false }: { isAdmin?: boolean }) {
  const router = useRouter();
  const { t } = useLocale();
  const pushToast = useUiStore((s) => s.pushToast);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError('');
    const result = isAdmin ? await loginAdmin(values) : await loginUser(values);
    switch (result.ok) {
      case true:
        pushToast('success', isAdmin ? t.admin.badge : t.auth.loginTitle);
        router.push(isAdmin ? '/admin' : '/profile');
        router.refresh();
        return;
      default:
        setServerError(result.error ?? 'Error');
    }
  };

  return (
    <div className="auth-card">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
        <LanguageSwitcher />
      </div>

      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <Link href="/" className="brand-logo" style={{ justifyContent: 'center', marginBottom: 16 }}>
          <span className="brand-emblem">K</span>
          <span className="brand-text" style={{ textAlign: 'left' }}>
            <span className="brand-name">KINOLUX</span>
            <span className="brand-sub">{isAdmin ? t.admin.consoleSub : t.brandSub}</span>
          </span>
        </Link>
        <h1 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 24, fontWeight: 800 }}>
          {isAdmin ? t.auth.adminLoginTitle : t.auth.loginTitle}
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 6 }}>
          {isAdmin ? t.auth.adminLoginSub : t.auth.loginSub}
        </p>
      </div>

      {serverError && <div className="alert-box alert-error">{serverError}</div>}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="email">{t.auth.email}</label>
          <input
            id="email"
            type="email"
            className="form-input"
            placeholder={isAdmin ? 'admin@kinolux.tj' : 'user@kinolux.tj'}
            {...register('email')}
          />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">{t.auth.password}</label>
          <input
            id="password"
            type="password"
            className="form-input"
            placeholder="••••••••"
            {...register('password')}
          />
          {errors.password && <span className="form-error">{errors.password.message}</span>}
        </div>

        <button
          type="submit"
          className={isAdmin ? 'btn btn-gold btn-lg' : 'btn btn-primary btn-lg'}
          style={{ width: '100%', marginTop: 8 }}
          disabled={isSubmitting}
        >
          {isAdmin ? <ShieldCheck size={18} /> : <LogIn size={18} />}
          <span>{isSubmitting ? t.auth.loggingIn : isAdmin ? t.auth.adminLoginBtn : t.auth.loginBtn}</span>
        </button>
      </form>

      <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-subtle)', textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
        {isAdmin ? (
          <Link href="/" style={{ color: 'var(--accent-gold)' }}>
            {t.auth.backToSite}
          </Link>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span>
              {t.auth.noAccount}{' '}
              <Link href="/register" style={{ color: '#fff', fontWeight: 700, textDecoration: 'underline' }}>
                {t.auth.registerLink}
              </Link>
            </span>
            <Link href="/admin/login" style={{ color: 'var(--accent-gold)', fontSize: 12 }}>
              {t.auth.adminLink}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
