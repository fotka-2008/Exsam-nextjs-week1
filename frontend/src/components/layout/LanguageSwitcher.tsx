'use client';

import { Globe } from 'lucide-react';
import { useLocale } from '@/components/providers/LocaleProvider';
import type { Locale } from '@/lib/i18n';

const OPTIONS: Array<{ code: Locale; label: string }> = [
  { code: 'tj', label: 'TJ' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' }
];

export function LanguageSwitcher() {
  const { locale, setLocale, isPending } = useLocale();

  return (
    <div
      className="lang-switcher"
      role="group"
      aria-label="Language switcher"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        padding: 3,
        borderRadius: 10,
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid var(--border-subtle)',
        opacity: isPending ? 0.7 : 1
      }}
    >
      <Globe size={13} style={{ color: 'var(--accent-gold)', marginLeft: 5, marginRight: 2 }} />
      {OPTIONS.map((opt) => {
        const active = locale === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLocale(opt.code)}
            style={{
              padding: '5px 8px',
              borderRadius: 7,
              border: 'none',
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.04em',
              background: active ? 'var(--accent-primary)' : 'transparent',
              color: active ? '#fff' : 'var(--text-secondary)',
              transition: 'all 0.2s ease'
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
