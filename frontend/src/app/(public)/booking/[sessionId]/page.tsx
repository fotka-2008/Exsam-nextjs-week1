import { notFound } from 'next/navigation';
import { fetchSessionById, fetchSessionSeats } from '@/services/cinemaService';
import { getCurrentUser } from '@/services/serverAuth';
import { SeatSelectorClient } from '@/components/booking/SeatSelectorClient';

export const dynamic = 'force-dynamic';

export default async function BookingSessionPage({
  params
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  let session = null;
  let initialSeats = null;
  try {
    [session, initialSeats] = await Promise.all([
      fetchSessionById(sessionId),
      fetchSessionSeats(sessionId, false)
    ]);
  } catch {
    notFound();
  }

  const { user } = await getCurrentUser();

  return (
    <SeatSelectorClient
      session={session}
      initialSeats={initialSeats}
      currentUser={user}
    />
  );
}
