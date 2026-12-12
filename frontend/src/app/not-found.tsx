import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ textAlign: 'center', maxWidth: 520 }}>
        <div
          style={{
            fontFamily: 'var(--font-montserrat), sans-serif',
            fontSize: 84,
            fontWeight: 900,
            lineHeight: 1,
            color: 'var(--accent-primary)',
            marginBottom: 12
          }}
        >
          404
        </div>
        <h1 className="section-title" style={{ marginBottom: 10 }}>Страница не найдена</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 26 }}>
          Возможно, сеанс уже завершился или ссылка устарела. Вернитесь к актуальной афише KinoLux.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/" className="btn btn-primary">
            Перейти к афише
          </Link>
          <Link href="/schedule" className="btn btn-secondary">
            Расписание сеансов
          </Link>
        </div>
      </div>
    </div>
  );
}
