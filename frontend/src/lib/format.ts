import { getDictionary, type Locale } from './i18n';

export function formatPriceTjs(amount: number, locale: Locale = 'ru'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const currency = getDictionary(locale).dates.currency;
  const numberLocale = locale === 'en' ? 'en-US' : 'ru-RU';
  return `${safe.toLocaleString(numberLocale)} ${currency}`;
}

export function formatDuration(minutes: number, locale: Locale = 'ru'): string {
  const safe = Number.isFinite(minutes) ? Math.max(0, Math.round(minutes)) : 0;
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  const d = getDictionary(locale).dates;
  return hours > 0 ? `${hours} ${d.hourShort} ${mins} ${d.minShort}` : `${mins} ${d.minShort}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getOffsetDateIso(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDateLabel(isoDate: string, locale: Locale = 'ru'): { top: string; bottom: string } {
  const today = getTodayIso();
  const tomorrow = getOffsetDateIso(1);
  const parts = isoDate.split('-').map(Number);
  const dateObj = new Date(parts[0] ?? 2026, (parts[1] ?? 1) - 1, parts[2] ?? 1);
  const dayNum = dateObj.getDate();
  const d = getDictionary(locale).dates;
  const monthName = d.months[dateObj.getMonth()] ?? '';
  const weekday = d.weekdays[dateObj.getDay()] ?? '';

  switch (isoDate) {
    case today:
      return { top: d.today, bottom: `${dayNum} ${monthName}` };
    case tomorrow:
      return { top: d.tomorrow, bottom: `${dayNum} ${monthName}` };
    default:
      return { top: weekday, bottom: `${dayNum} ${monthName}` };
  }
}

export function formatFullDate(isoDate: string, locale: Locale = 'ru'): string {
  const parts = String(isoDate ?? '').split('-').map(Number);
  const valid = parts.length === 3 && parts.every(Number.isFinite);
  switch (valid) {
    case false:
      return isoDate;
    default: {
      const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
      const dayNum = dateObj.getDate();
      const monthName = getDictionary(locale).dates.months[dateObj.getMonth()] ?? '';
      return `${dayNum} ${monthName} ${parts[0]}`;
    }
  }
}

export function getBookingStatusLabel(status: string, locale: Locale = 'ru'): string {
  const s = getDictionary(locale).statuses;
  switch (status) {
    case 'confirmed':
      return s.confirmed;
    case 'pending':
      return s.pending;
    case 'completed':
      return s.completed;
    case 'cancelled':
      return s.cancelled;
    default:
      return status;
  }
}

export function getMovieStatusLabel(status: string, locale: Locale = 'ru'): string {
  const s = getDictionary(locale).statuses;
  switch (status) {
    case 'now_showing':
      return s.now_showing;
    case 'coming_soon':
      return s.coming_soon;
    case 'archived':
      return s.archived;
    default:
      return status;
  }
}
