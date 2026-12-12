import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/services/serverAuth';
import { fetchMyBookings } from '@/services/cinemaService';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary } from '@/lib/i18n';
import { UserBookingsList } from '@/components/booking/UserBookingsList';

export const dynamic = 'force-dynamic';

export default async function ProfileBookingsPage() {
  const [{ user, token }, locale] = await Promise.all([getCurrentUser(), getServerLocale()]);
  !user && redirect('/login');
  const t = getDictionary(locale);

  const bookings = await fetchMyBookings(token);

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 21, fontWeight: 800, marginBottom: 18 }}>
        {t.profile.historyTitle} ({bookings.length})
      </h2>
      <UserBookingsList initialBookings={bookings} />
    </div>
  );
}
