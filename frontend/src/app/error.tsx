'use client';

import Link from 'next/link';

export default function RootError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div className="badge badge-red" style={{ marginBottom: 14 }}>Ошибка загрузки</div>
        <h1 className="section-title" style={{ marginBottom: 10 }}>Что-то пошло не так</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
          {error.message ? error.message : 'Не удалось загрузить данные с сервера кинотеатра.'}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" onClick={reset} className="btn btn-primary">
            Повторить попытку
          </button>
          <Link href="/" className="btn btn-secondary">
            На главную
          </Link>
        </div>
      </div>
    </div>
  );
}
