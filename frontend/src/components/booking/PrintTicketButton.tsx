'use client';

import { Printer } from 'lucide-react';
import { useLocale } from '@/components/providers/LocaleProvider';

export function PrintTicketButton() {
  const { t } = useLocale();
  return (
    <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
      <Printer size={16} />
      <span>{t.booking.printTicket}</span>
    </button>
  );
}
