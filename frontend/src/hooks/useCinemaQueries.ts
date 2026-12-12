'use client';

import { useQuery } from '@tanstack/react-query';
import {
  fetchCinemas,
  fetchMovies,
  fetchSessionSeats,
  fetchSessions,
  type MovieFilters,
  type SessionFilters
} from '@/services/cinemaService';
import type { Movie, Session, SessionSeatsSnapshot } from '@/types/cinema';

export function useMoviesQuery(filters: MovieFilters, initialData?: Movie[]) {
  return useQuery({
    queryKey: ['movies', filters],
    queryFn: () => fetchMovies(filters, true),
    initialData,
    staleTime: 15_000
  });
}

export function useCinemasQuery() {
  return useQuery({
    queryKey: ['cinemas'],
    queryFn: () => fetchCinemas(true),
    staleTime: 60_000
  });
}

export function useSessionsQuery(filters: SessionFilters, initialData?: Session[]) {
  return useQuery({
    queryKey: ['sessions', filters],
    queryFn: () => fetchSessions(filters, true),
    initialData,
    staleTime: 10_000
  });
}

export function useSessionSeatsQuery(sessionId: string, initialData?: SessionSeatsSnapshot) {
  return useQuery({
    queryKey: ['session-seats', sessionId],
    queryFn: () => fetchSessionSeats(sessionId, true),
    initialData,
    staleTime: 0,
    refetchInterval: 8000,
    refetchOnWindowFocus: true
  });
}
