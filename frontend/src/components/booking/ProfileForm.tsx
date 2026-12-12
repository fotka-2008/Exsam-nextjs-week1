'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { updateProfile } from '@/actions/auth';
import { profileSchema, type ProfileFormValues } from '@/schemas/auth';
import { useUiStore } from '@/store/useUiStore';
import { useLocale } from '@/components/providers/LocaleProvider';
import type { User } from '@/types/cinema';

export function ProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const { t } = useLocale();
  const pushToast = useUiStore((s) => s.pushToast);
  const [serverError, setServerError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting }
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      phone: user.phone ?? '',
      newPassword: ''
    }
  });

  const onSubmit = async (values: ProfileFormValues) => {
    setServerError('');
    setSavedMsg('');
    const res = await updateProfile(values);
    switch (res.ok) {
      case true:
        resetField('newPassword');
        setSavedMsg(t.profile.savedOk);
        pushToast('success', t.profile.savedOk);
        router.refresh();
        return;
      default:
        setServerError(res.error ?? 'Error');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card-panel" noValidate>
      <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 19, fontWeight: 800, marginBottom: 18 }}>
        {t.profile.personalData}
      </h2>

      {serverError && <div className="alert-box alert-error">{serverError}</div>}
      {savedMsg && <div className="alert-box alert-success">{savedMsg}</div>}

      <div className="form-grid-2">
        <div className="form-group">
          <label className="form-label" htmlFor="prof-name">{t.auth.name}</label>
          <input id="prof-name" className="form-input" {...register('name')} />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="prof-phone">{t.auth.phone}</label>
          <input id="prof-phone" className="form-input" {...register('phone')} />
          {errors.phone && <span className="form-error">{errors.phone.message}</span>}
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-group">
          <label className="form-label" htmlFor="prof-email">{t.auth.email}</label>
          <input id="prof-email" className="form-input" value={user.email} disabled style={{ opacity: 0.65 }} />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="prof-pass">{t.profile.newPasswordOpt}</label>
          <input
            id="prof-pass"
            type="password"
            className="form-input"
            placeholder={t.profile.keepEmptyHint}
            {...register('newPassword')}
          />
          {errors.newPassword && <span className="form-error">{errors.newPassword.message}</span>}
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
        <Save size={16} />
        <span>{isSubmitting ? t.profile.saving : t.profile.saveChanges}</span>
      </button>
    </form>
  );
}
